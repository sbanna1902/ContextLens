"""Unit tests for authentication middleware and session token rotation."""
import pytest
from src.auth.tokens import decode_access_token, create_access_token
from src.auth.session import SessionStore

@pytest.mark.asyncio
async def test_session_lifecycle():
    store = SessionStore()
    sess_id = await store.create_session(user_id="usr_test_1", ttl_hours=1)
    assert sess_id.startswith("sess_usr_test_1")
    
    session = await store.get_session(sess_id)
    assert session is not None
    assert session["user_id"] == "usr_test_1"
    
    revoked = await store.revoke_session(sess_id)
    assert revoked is True
