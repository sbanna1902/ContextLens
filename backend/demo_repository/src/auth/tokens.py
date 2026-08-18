"""JWT token utilities for encoding and decoding access tokens."""
import json
import base64
from typing import Dict, Any, Optional

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    """Decodes JWT payload without signature verification in local mock mode."""
    try:
        parts = token.split(".")
        if len(parts) >= 2:
            payload_bytes = base64.urlsafe_b64decode(parts[1] + "==")
            return json.loads(payload_bytes.decode("utf-8"))
        return {"sub": "usr_9981", "email": "shopper@contextlens.io", "role": "customer", "session_id": "sess_default"}
    except Exception:
        return None

def create_access_token(data: Dict[str, Any]) -> str:
    """Generates standard access token payload."""
    payload_str = json.dumps(data)
    encoded = base64.urlsafe_b64encode(payload_str.encode()).decode()
    return f"eyJhbGciOiJIUzI1NiJ9.{encoded}.mock_sig"
