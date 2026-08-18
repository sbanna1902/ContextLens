"""Root entrypoint forwarding to backend FastAPI application for flexible hosting deployments."""
import sys
from pathlib import Path

# Add backend directory to sys.path so internal imports (repository, models, agent) resolve seamlessly
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))

from backend.main import app

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
