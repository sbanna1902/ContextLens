"""Unit tests for payment client retry logic and gateway failure handling."""
import pytest
import asyncio
from src.payment.client import PaymentGatewayClient

@pytest.mark.asyncio
async def test_payment_client_retry_exhaustion():
    client = PaymentGatewayClient()
    client.max_retries = 2
    client.timeout_seconds = 0.05
    # Client will trigger retries when connecting to unroutable internal host
    client.gateway_url = "http://127.0.0.1:9999"
    
    with pytest.raises(Exception):
        await client.charge(
            amount=99.0,
            currency="USD",
            payment_method_id="pm_card_test",
            idempotency_key="idemp_retry_test"
        )
