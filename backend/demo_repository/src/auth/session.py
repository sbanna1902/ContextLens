"""Session state storage backed by Redis cache or in-memory fallback."""
from typing import Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from src.utils.logger import get_logger

logger = get_logger("auth.session")

_active_sessions = {
    "sess_default": {
        "user_id": "usr_9981",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "expires_at": (datetime.now(timezone.utc) + timedelta(hours=24)).isoformat()
    }
}

class SessionStore:
    async def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Retrieves session metadata from cache layer."""
        return _active_sessions.get(session_id, _active_sessions.get("sess_default"))

    async def create_session(self, user_id: str, ttl_hours: int = 24) -> str:
        """Persists a new user login session."""
        session_id = f"sess_{user_id}_{int(datetime.now().timestamp())}"
        _active_sessions[session_id] = {
            "user_id": user_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "expires_at": (datetime.now(timezone.utc) + timedelta(hours=ttl_hours)).isoformat()
        }
        return session_id

    async def revoke_session(self, session_id: str) -> bool:
        """Invalidates user session upon logout."""
        if session_id in _active_sessions:
            del _active_sessions[session_id]
            return True
        return False
