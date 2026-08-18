"""Data access queries for orders, carts, and transactions."""
from typing import Dict, Any, Optional, List
import uuid
from datetime import datetime, timezone
from src.utils.logger import get_logger

logger = get_logger("db.queries")

_mock_carts = {
    "cart_active_101": {
        "id": "cart_active_101",
        "user_id": "usr_9981",
        "items": [
            {"sku": "SKU-PRO-KB", "title": "Mechanical Keyboard", "price": 149.99, "quantity": 1},
            {"sku": "SKU-ACC-WR", "title": "Ergonomic Wrist Rest", "price": 29.99, "quantity": 1}
        ]
    }
}

_mock_orders = {}

async def get_cart_items(cart_id: str) -> Optional[Dict[str, Any]]:
    """Fetches line items associated with cart identifier."""
    if cart_id in _mock_carts:
        return _mock_carts[cart_id]
    # Default fallback for testing
    return {
        "id": cart_id,
        "user_id": "usr_9981",
        "items": [{"sku": "SKU-DEFAULT-ITEM", "title": "Standard Item", "price": 49.99, "quantity": 1}]
    }

async def create_order_record(
    user_id: str,
    items: List[Dict[str, Any]],
    total_amount: float,
    payment_id: str,
    shipping_address: Dict[str, Any]
) -> Dict[str, Any]:
    """Inserts completed order record into persistent store."""
    order_id = f"ord_{uuid.uuid4().hex[:10]}"
    order = {
        "id": order_id,
        "user_id": user_id,
        "items": items,
        "total_amount": total_amount,
        "payment_id": payment_id,
        "shipping_address": shipping_address,
        "status": "confirmed",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    _mock_orders[order_id] = order
    logger.info("Order recorded successfully", extra={"order_id": order_id, "amount": total_amount})
    return order

async def update_order_status(order_id: str, status: str) -> bool:
    """Updates order fulfillment status."""
    if order_id in _mock_orders:
        _mock_orders[order_id]["status"] = status
        return True
    return False
