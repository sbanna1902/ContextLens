"""Checkout controller handling HTTP requests and input serialization."""
from typing import Dict, Any
from fastapi import APIRouter, HTTPException, Depends, Request
from src.checkout.service import CheckoutService
from src.checkout.exceptions import CheckoutError, PaymentGatewayTimeout, InventoryLockFailed
from src.auth.middleware import get_authenticated_user
from src.utils.validation import validate_checkout_payload
from src.utils.logger import get_logger
from src.utils.metrics import track_checkout_attempt

router = APIRouter(prefix="/checkout", tags=["checkout"])
logger = get_logger("checkout.controller")

@router.post("/process")
async def process_checkout(
    payload: Dict[str, Any],
    user: Dict[str, Any] = Depends(get_authenticated_user)
):
    """
    Main checkout entry point.
    Validates cart payload, verifies customer eligibility, and delegates to CheckoutService.
    """
    track_checkout_attempt(user_id=user["id"])
    logger.info("Received checkout request", extra={"user_id": user["id"], "cart_id": payload.get("cart_id")})
    
    # 1. Payload validation
    validation_res = validate_checkout_payload(payload)
    if not validation_res.is_valid:
        logger.warning("Checkout validation failed", extra={"errors": validation_res.errors})
        raise HTTPException(status_code=400, detail={"errors": validation_res.errors})
        
    # 2. Service execution
    service = CheckoutService()
    try:
        order = await service.execute_checkout(
            user_id=user["id"],
            cart_id=payload["cart_id"],
            payment_method_id=payload["payment_method_id"],
            shipping_address=payload["shipping_address"]
        )
        return {"status": "success", "order_id": order["id"], "amount": order["total_amount"]}
    except PaymentGatewayTimeout as e:
        logger.error("Checkout failed due to payment gateway timeout", extra={"error": str(e)})
        raise HTTPException(status_code=504, detail="Payment gateway timeout. Please retry shortly.")
    except InventoryLockFailed as e:
        logger.warning("Inventory lock contention during checkout", extra={"error": str(e)})
        raise HTTPException(status_code=409, detail="One or more items in your cart are no longer available.")
    except CheckoutError as e:
        logger.error("Checkout execution error", extra={"error": str(e)})
        raise HTTPException(status_code=400, detail=str(e))
