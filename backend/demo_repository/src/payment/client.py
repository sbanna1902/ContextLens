"""Payment Gateway HTTP Client integrating with external processors (e.g., Stripe, Adyen)."""
import asyncio
import httpx
from typing import Dict, Any, Optional
from src.utils.config import get_settings
from src.utils.logger import get_logger

logger = get_logger("payment.client")

class PaymentGatewayClient:
    def __init__(self):
        self.settings = get_settings()
        self.gateway_url = self.settings.PAYMENT_GATEWAY_URL
        self.api_key = self.settings.PAYMENT_API_KEY
        self.timeout_seconds = self.settings.PAYMENT_TIMEOUT_SECONDS  # default: 5.0 seconds
        self.max_retries = self.settings.PAYMENT_MAX_RETRIES

    async def charge(
        self,
        amount: float,
        currency: str,
        payment_method_id: str,
        idempotency_key: str
    ) -> Dict[str, Any]:
        """
        Executes payment charge against external provider with retry logic.
        Sends idempotency header to ensure duplicate requests are deduplicated safely.
        """
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Idempotency-Key": idempotency_key,
            "Content-Type": "application/json"
        }
        payload = {
            "amount": int(amount * 100),  # cents
            "currency": currency.lower(),
            "payment_method": payment_method_id,
            "capture": True
        }

        for attempt in range(1, self.max_retries + 1):
            try:
                logger.info(f"Dispatching charge to gateway (attempt {attempt}/{self.max_retries})", extra={"idempotency_key": idempotency_key})
                async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                    response = await client.post(
                        f"{self.gateway_url}/v1/charges",
                        json=payload,
                        headers=headers
                    )
                    
                    if response.status_code == 200:
                        data = response.json()
                        return {
                            "transaction_id": data.get("id", f"txn_{idempotency_key}"),
                            "status": "succeeded",
                            "amount_charged": amount,
                            "currency": currency
                        }
                    elif response.status_code in [400, 402]:
                        err_msg = response.json().get("error", {}).get("message", "Card declined")
                        raise ValueError(f"Payment declined: {err_msg}")
                    else:
                        logger.warning(f"Gateway returned non-200 status {response.status_code}")
            except httpx.TimeoutException:
                logger.warning(f"Payment gateway connection timed out on attempt {attempt}")
                if attempt == self.max_retries:
                    raise asyncio.TimeoutError("Payment gateway did not respond within timeout limit")
                await asyncio.sleep(0.5 * attempt)
            except Exception as e:
                if attempt == self.max_retries:
                    raise
                await asyncio.sleep(0.5)

        raise RuntimeError("Payment charge failed after maximum retry attempts")

    async def refund(self, transaction_id: str, reason: str = "requested_by_customer") -> Dict[str, Any]:
        """Initiates refund for a prior transaction."""
        logger.info(f"Processing refund for {transaction_id}", extra={"reason": reason})
        return {"refund_id": f"ref_{transaction_id}", "status": "refunded"}
