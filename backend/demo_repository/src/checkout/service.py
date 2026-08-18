"""Core checkout orchestration service."""
from typing import Dict, Any, List
import uuid
import asyncio
from src.payment.client import PaymentGatewayClient
from src.payment.transaction import create_transaction_record, mark_transaction_status
from src.inventory.service import InventoryReservationService
from src.db.queries import get_cart_items, create_order_record, update_order_status
from src.db.connection import get_db_session
from src.checkout.exceptions import CheckoutError, PaymentGatewayTimeout, InventoryLockFailed
from src.utils.logger import get_logger
from src.utils.metrics import track_checkout_success, track_checkout_failure

logger = get_logger("checkout.service")

class CheckoutService:
    def __init__(self):
        self.payment_client = PaymentGatewayClient()
        self.inventory_service = InventoryReservationService()

    async def execute_checkout(
        self,
        user_id: str,
        cart_id: str,
        payment_method_id: str,
        shipping_address: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes multi-step checkout workflow:
        1. Fetch and verify cart items
        2. Acquire distributed inventory locks
        3. Authorize payment charge via PaymentGatewayClient
        4. Commit order database records
        5. Release locks or initiate compensating rollback on error
        """
        cart = await get_cart_items(cart_id)
        if not cart or not cart.get("items"):
            raise CheckoutError("Cart is empty or does not exist")

        total_amount = sum(item["price"] * item["quantity"] for item in cart["items"])
        idempotency_key = f"chk_{cart_id}_{uuid.uuid4().hex[:10]}"
        
        # Step 1: Reserve inventory
        lock_token = await self.inventory_service.reserve_items(cart["items"], ttl_seconds=300)
        if not lock_token:
            track_checkout_failure(reason="inventory_lock_failed")
            raise InventoryLockFailed("Unable to secure temporary reservation for cart items")

        # Step 2: Payment processing
        try:
            payment_res = await self.payment_client.charge(
                amount=total_amount,
                currency="USD",
                payment_method_id=payment_method_id,
                idempotency_key=idempotency_key
            )
        except asyncio.TimeoutError:
            # Payment gateway timed out - release inventory reservation to prevent stock lock
            await self.inventory_service.release_reservation(lock_token)
            track_checkout_failure(reason="payment_gateway_timeout")
            logger.critical("Payment gateway timeout encountered during checkout execution", extra={"cart_id": cart_id})
            raise PaymentGatewayTimeout("Upstream payment provider did not respond within configured timeout window")
        except Exception as e:
            await self.inventory_service.release_reservation(lock_token)
            track_checkout_failure(reason="payment_charge_error")
            logger.error("Payment charge failed", extra={"error": str(e)})
            raise CheckoutError(f"Payment transaction failed: {str(e)}")

        # Step 3: Create Order Record
        try:
            order = await create_order_record(
                user_id=user_id,
                items=cart["items"],
                total_amount=total_amount,
                payment_id=payment_res["transaction_id"],
                shipping_address=shipping_address
            )
            await self.inventory_service.commit_reservation(lock_token)
            track_checkout_success(order_id=order["id"], amount=total_amount)
            return order
        except Exception as db_err:
            logger.error("Failed to commit order record after successful charge", extra={"error": str(db_err)})
            # Trigger asynchronous payment refund rollback
            await self.payment_client.refund(payment_res["transaction_id"], reason="db_commit_failure")
            await self.inventory_service.release_reservation(lock_token)
            raise CheckoutError("Internal error recording final order. Charge has been refunded.")
