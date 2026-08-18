"""Domain exceptions for checkout operations."""

class CheckoutError(Exception):
    """Base exception for all checkout processing errors."""
    pass

class PaymentGatewayTimeout(CheckoutError):
    """Raised when upstream payment provider fails to respond in SLA window."""
    pass

class InventoryLockFailed(CheckoutError):
    """Raised when item stock cannot be reserved for checkout."""
    pass

class InvalidCartState(CheckoutError):
    """Raised when cart contents are invalid or modified during checkout."""
    pass
