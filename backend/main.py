"""FastAPI application for ContextLens backend."""
import os
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from models import AnalyzeRequest, AnalyzeResponse, HealthResponse, RepositorySummary
from repository import repo_service
from agent import analyze_task, get_llm_provider_info

app = FastAPI(
    title="ContextLens API",
    description="Context-aware AI coding workflow and context engineering prototype.",
    version="1.0.0"
)

# CORS configuration: Allow localhost, all Vercel preview/production domains, and wildcard
allowed_origins_env = os.getenv("CORS_ORIGINS", "")
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://localhost:4173",
    "https://context-lens-mocha.vercel.app",
    "https://contextlens.vercel.app"
]
if allowed_origins_env and allowed_origins_env != "*":
    for origin in allowed_origins_env.split(","):
        o = origin.strip()
        if o and o not in allowed_origins:
            allowed_origins.append(o)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins if allowed_origins_env != "*" else ["*"],
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:\d+|http://127\.0\.0\.1:\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["root"])
async def root():
    """Root endpoint welcoming visitors and providing documentation links."""
    return {
        "app": "ContextLens API",
        "status": "online",
        "documentation": "/docs",
        "health": "/api/health",
        "repository": "/api/repository"
    }

@app.get("/api/health", response_model=HealthResponse, tags=["health"])
async def health_check():
    """Health check endpoint and LLM status."""
    provider, _ = get_llm_provider_info()
    return HealthResponse(
        status="ok",
        app="ContextLens",
        version="1.0.0",
        llm_enabled=provider is not None,
        llm_provider=provider
    )

@app.get("/api/repository", response_model=RepositorySummary, tags=["repository"])
async def get_repository_meta():
    """Returns repository metadata, file index, symbols, and token statistics."""
    return repo_service.get_summary()

@app.post("/api/analyze", response_model=AnalyzeResponse, tags=["agent"])
async def analyze_task_endpoint(request: AnalyzeRequest):
    """
    Executes the ContextLens context-aware agent pipeline:
    Task -> Scan -> Rank -> Select Context -> Explain -> AI Reasoning -> Structured Result.
    """
    task_text = request.task.strip()
    if not task_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Task prompt cannot be empty."
        )

    try:
        response = await analyze_task(task_text)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis pipeline encountered an error: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
