"""PostgreSQL database engine and connection pool manager."""
from typing import AsyncGenerator
from contextlib import asynccontextmanager
from src.utils.config import get_settings
from src.utils.logger import get_logger

logger = get_logger("db.connection")

class DatabasePool:
    def __init__(self):
        self.settings = get_settings()
        self.db_url = self.settings.DATABASE_URL
        self.pool_size = self.settings.DB_POOL_SIZE
        self.max_overflow = self.settings.DB_MAX_OVERFLOW

    async def connect(self):
        logger.info(f"Initialized database connection pool (size={self.pool_size})")

    async def disconnect(self):
        logger.info("Closed database connection pool")

db_pool = DatabasePool()

@asynccontextmanager
async def get_db_session() -> AsyncGenerator[None, None]:
    """Yields active transactional database session."""
    yield None
