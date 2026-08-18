"""Transaction persistence and ledger tracking."""
from typing import Dict, Any, Optional
from datetime import datetime, timezone
import uuid
from src.utils.logger import get_logger

logger = get_logger("payment.transaction")

_in_memory_transactions = {}

async def create_transaction_record(
    order_id: str,
    amount: float,
    currency: str,
    idempotency_key: str,
    payment_method: str
) -> Dict[str, Any]:
    """Records payment intent and initial state in the financial ledger."""
    txn_id = f"txn_{uuid.uuid4().hex[:12]}"
    record = {
        "id": txn_id,
        "order_id": order_id,
        "amount": amount,
        "currency": currency,
        "idempotency_key": idempotency_key,
        "payment_method": payment_method,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    _in_memory_transactions[txn_id] = record
    logger.info("Created transaction record", extra={"transaction_id": txn_id, "amount": amount})
    return record

async def mark_transaction_status(transaction_id: str, status: str, error_details: Optional[str] = None) -> Dict[str, Any]:
    """Updates ledger status (e.g., succeeded, failed, refunded)."""
    if transaction_id not in _in_memory_transactions:
        logger.warning(f"Transaction {transaction_id} not found in active ledger")
        return {"id": transaction_id, "status": status}
    
    _in_memory_transactions[transaction_id]["status"] = status
    if error_details:
        _in_memory_transactions[transaction_id]["error"] = error_details
    return _in_memory_transactions[transaction_id]
