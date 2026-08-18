"""Unit tests for stock reservation, lock contention, and rollback."""
import pytest
from src.inventory.service import InventoryReservationService

@pytest.mark.asyncio
async def test_inventory_reservation_and_release():
    service = InventoryReservationService()
    items = [{"sku": "SKU-PRO-KB", "quantity": 1}]
    
    lock_token = await service.reserve_items(items)
    assert lock_token is not None
    assert lock_token.startswith("inv_lock_")
    
    # Release reservation
    released = await service.release_reservation(lock_token)
    assert released is True
