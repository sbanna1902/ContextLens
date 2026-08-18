"""Validation helper functions and payload verification models."""
from typing import Dict, Any, List
from pydantic import BaseModel, Field

class ValidationResult(BaseModel):
    is_valid: bool
    errors: List[str] = Field(default_factory=list)

def validate_checkout_payload(payload: Dict[str, Any]) -> ValidationResult:
    """
    Validates mandatory checkout payload keys, address structure, and payment method tokens.
    """
    errors = []
    if not payload.get("cart_id"):
        errors.append("Missing required field: 'cart_id'")
        
    if not payload.get("payment_method_id"):
        errors.append("Missing required field: 'payment_method_id'")
    elif not payload["payment_method_id"].startswith(("pm_", "tok_", "card_")):
        errors.append("Invalid payment_method_id format (must begin with 'pm_', 'tok_', or 'card_')")

    address = payload.get("shipping_address")
    if not address or not isinstance(address, dict):
        errors.append("Missing or malformed 'shipping_address' object")
    else:
        if not address.get("street"):
            errors.append("Shipping address missing 'street'")
        if not address.get("city"):
            errors.append("Shipping address missing 'city'")
        if not address.get("zip"):
            errors.append("Shipping address missing 'zip'")

    return ValidationResult(is_valid=len(errors) == 0, errors=errors)
