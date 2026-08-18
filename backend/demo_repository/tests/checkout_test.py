"""Unit tests for checkout service failure modes and success paths."""
import pytest
import asyncio
from src.checkout.service import CheckoutService
from src.checkout.exceptions import CheckoutError, PaymentGatewayTimeout, InventoryLockFailed

@pytest.mark.asyncio
async def test_checkout_empty_cart_raises_error():
    service = CheckoutService()
    with pytest.raises(CheckoutError, match="empty or does not exist"):
        await service.execute_checkout(
            user_id="usr_9981",
            cart_id="cart_non_existent",
            payment_method_id="pm_valid_card",
            shipping_address={"street": "100 Main St", "city": "Seattle", "zip": "98101"}
        )

@pytest.mark.asyncio
async def test_checkout_handles_payment_timeout(monkeypatch):
    service = CheckoutService()
    async def mock_charge_timeout(*args, **kwargs):
        raise asyncio.TimeoutError("Upstream timeout")

    monkeypatch.setattr(service.payment_client, "charge", mock_charge_timeout)

    with pytest.raises(PaymentGatewayTimeout):
        await service.execute_checkout(
            user_id="usr_9981",
            cart_id="cart_active_101",
            payment_method_id="pm_timeout_trigger",
            shipping_address={"street": "100 Main St", "city": "Seattle", "zip": "98101"}
        )
