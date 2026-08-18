"""Telemetry and metrics counters for service operations."""
from typing import Dict, Any

_metrics_store = {
    "checkout_attempts": 0,
    "checkout_successes": 0,
    "checkout_failures": 0,
    "failure_reasons": {}
}

def track_checkout_attempt(user_id: str):
    _metrics_store["checkout_attempts"] += 1

def track_checkout_success(order_id: str, amount: float):
    _metrics_store["checkout_successes"] += 1

def track_checkout_failure(reason: str):
    _metrics_store["checkout_failures"] += 1
    reasons = _metrics_store["failure_reasons"]
    reasons[reason] = reasons.get(reason, 0) + 1

def get_metrics_snapshot() -> Dict[str, Any]:
    return _metrics_store.copy()
