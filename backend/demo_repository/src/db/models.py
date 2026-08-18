"""Database entity definitions and data schemas."""
from typing import Dict, Any, List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class OrderModel(BaseModel):
    id: str
    user_id: str
    items: List[Dict[str, Any]]
    total_amount: float
    payment_id: str
    status: str = "pending"
    created_at: datetime

class PaymentLedgerModel(BaseModel):
    id: str
    order_id: str
    amount: float
    currency: str
    idempotency_key: str
    status: str
    created_at: datetime

class UserModel(BaseModel):
    id: str
    email: str
    role: str = "customer"
    is_active: bool = True
