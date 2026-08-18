"""Application environment settings and runtime configuration."""
from pydantic import BaseModel
import os

class AppSettings(BaseModel):
    APP_NAME: str = "demo-commerce"
    ENVIRONMENT: str = os.getenv("APP_ENV", "production")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://app:secret@localhost:5432/commerce_db")
    DB_POOL_SIZE: int = int(os.getenv("DB_POOL_SIZE", "20"))
    DB_MAX_OVERFLOW: int = int(os.getenv("DB_MAX_OVERFLOW", "10"))
    
    PAYMENT_GATEWAY_URL: str = os.getenv("PAYMENT_GATEWAY_URL", "https://api.payment-gateway.internal")
    PAYMENT_API_KEY: str = os.getenv("PAYMENT_API_KEY", "sk_test_mock_secret_key_8891")
    PAYMENT_TIMEOUT_SECONDS: float = float(os.getenv("PAYMENT_TIMEOUT_SECONDS", "4.0"))
    PAYMENT_MAX_RETRIES: int = int(os.getenv("PAYMENT_MAX_RETRIES", "3"))

    REDIS_HOST: str = os.getenv("REDIS_HOST", "localhost")
    REDIS_PORT: int = int(os.getenv("REDIS_PORT", "6379"))

_cached_settings = None

def get_settings() -> AppSettings:
    global _cached_settings
    if _cached_settings is None:
        _cached_settings = AppSettings()
    return _cached_settings
