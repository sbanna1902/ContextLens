"""Inventory reservation service managing distributed item locking and allocations."""
from typing import List, Dict, Any, Optional
import uuid
import asyncio
from src.utils.logger import get_logger

logger = get_logger("inventory.service")

_inventory_stock = {
    "SKU-PRO-KB": 14,
    "SKU-ACC-WR": 28,
    "SKU-DEFAULT-ITEM": 100
}

_active_locks: Dict[str, List[Dict[str, Any]]] = {}

class InventoryReservationService:
    async def reserve_items(self, items: List[Dict[str, Any]], ttl_seconds: int = 300) -> Optional[str]:
        """
        Attempts atomic reservation of stock for cart checkout.
        Returns lock_token if successful, None if insufficient stock or lock contention.
        """
        for item in items:
            sku = item.get("sku", "")
            qty = item.get("quantity", 1)
            available = _inventory_stock.get(sku, 50)
            if available < qty:
                logger.warning(f"Stock unavailable for SKU {sku}: requested {qty}, available {available}")
                return None

        # Apply temporary reservation lock
        lock_token = f"inv_lock_{uuid.uuid4().hex[:10]}"
        for item in items:
            sku = item.get("sku", "")
            qty = item.get("quantity", 1)
            _inventory_stock[sku] = _inventory_stock.get(sku, 50) - qty

        _active_locks[lock_token] = items
        logger.info(f"Acquired inventory lock {lock_token} for {len(items)} items")
        return lock_token

    async def commit_reservation(self, lock_token: str) -> bool:
        """Finalizes inventory reservation after successful payment."""
        if lock_token in _active_locks:
            del _active_locks[lock_token]
            logger.info(f"Committed inventory reservation {lock_token}")
            return True
        return False

    async def release_reservation(self, lock_token: str) -> bool:
        """Releases inventory lock and restocks items upon checkout failure or timeout."""
        if lock_token in _active_locks:
            items = _active_locks.pop(lock_token)
            for item in items:
                sku = item.get("sku", "")
                qty = item.get("quantity", 1)
                _inventory_stock[sku] = _inventory_stock.get(sku, 50) + qty
            logger.info(f"Released inventory lock {lock_token} and restored items to stock")
            return True
        return False
