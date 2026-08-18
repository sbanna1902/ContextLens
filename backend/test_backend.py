"""Unit and integration tests for ContextLens backend."""
import pytest
from fastapi.testclient import TestClient
from main import app
from repository import repo_service
from context_ranker import rank_files, build_context

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["app"] == "ContextLens"

def test_repository_endpoint():
    response = client.get("/api/repository")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "demo-commerce"
    assert data["total_files"] == 24
    assert len(data["directories"]) >= 6
    assert data["total_tokens"] > 1000

def test_analyze_empty_task_returns_400():
    response = client.post("/api/analyze", json={"task": "   "})
    assert response.status_code == 400

def test_analyze_checkout_task():
    task = "Find why checkout requests are failing and suggest where I should investigate first."
    response = client.post("/api/analyze", json={"task": task})
    assert response.status_code == 200
    data = response.json()
    
    assert data["files_scanned"] == 24
    assert data["files_selected"] >= 3
    assert len(data["selected_files"]) >= 3
    assert len(data["excluded_files"]) > 0
    assert data["token_reduction_percent"] > 50.0
    
    # Check that selected files include checkout / payment files
    selected_paths = [f["path"] for f in data["selected_files"]]
    assert any("checkout/service.py" in p for p in selected_paths)
    assert any("payment/client.py" in p for p in selected_paths)
    
    # Check analysis structure
    analysis = data["analysis"]
    assert len(analysis["understanding"]) > 20
    assert len(analysis["investigation"]) > 0
    assert len(analysis["evidence"]) > 0
    assert len(analysis["plan"]) > 0
    assert len(analysis["likely_files"]) > 0
    
    # Check agent steps
    assert len(data["agent_steps"]) == 6

def test_analyze_auth_task():
    task = "Find the authentication flow and how user sessions are validated."
    response = client.post("/api/analyze", json={"task": task})
    assert response.status_code == 200
    data = response.json()
    selected_paths = [f["path"] for f in data["selected_files"]]
    assert any("auth/" in p for p in selected_paths)

if __name__ == "__main__":
    pytest.main(["-v", __file__])
