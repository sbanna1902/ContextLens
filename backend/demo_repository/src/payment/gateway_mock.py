"""Mock gateway service for local simulation and contract testing."""
import asyncio
from typing import Dict, Any

class MockPaymentGateway:
    def __init__(self, simulate_latency_ms: int = 200, failure_rate: float = 0.0):
        self.latency_ms = simulate_latency_ms
        self.failure_rate = failure_rate

    async def execute_mock_charge(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Simulates external gateway roundtrip latency and responses."""
        await asyncio.sleep(self.latency_ms / 1000.0)
        return {
            "id": f"mock_ch_{payload.get('idempotency_key', 'def')}",
            "status": "succeeded",
            "captured": True
        }
