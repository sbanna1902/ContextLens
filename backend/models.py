"""Pydantic data models for ContextLens backend."""
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class FileMeta(BaseModel):
    path: str
    directory: str
    filename: str
    extension: str
    lines_of_code: int
    estimated_tokens: int
    symbols: List[str] = Field(default_factory=list)
    imports: List[str] = Field(default_factory=list)

class RepositorySummary(BaseModel):
    name: str = "demo-commerce"
    total_files: int
    total_directories: int
    total_lines: int
    total_tokens: int
    directories: List[str]
    files: List[FileMeta]

class FileScore(BaseModel):
    path: str
    score: int = Field(ge=0, le=100, description="Relevance score from 0 to 100")
    reason: str
    estimated_tokens: int
    lines_of_code: int = 0
    match_signals: Dict[str, float] = Field(default_factory=dict)
    matched_symbols: List[str] = Field(default_factory=list)
    content_snippet: Optional[str] = None
    full_content: Optional[str] = None

class ExcludedFile(BaseModel):
    path: str
    score: int
    reason: str
    estimated_tokens: int

class AgentStep(BaseModel):
    step_id: int
    name: str
    status: str = "completed"  # pending, in_progress, completed, failed
    detail: str
    timestamp_ms: Optional[float] = None

class AnalysisContent(BaseModel):
    understanding: str
    investigation: List[str]
    evidence: List[str]
    plan: List[str]
    likely_files: List[str]
    uncertainty_notes: Optional[str] = None

class AnalyzeRequest(BaseModel):
    task: str = Field(..., min_length=1, description="Coding task or question provided by the user")

class AnalyzeResponse(BaseModel):
    task: str
    files_scanned: int
    files_selected: int
    total_repo_tokens: int
    context_tokens: int
    token_reduction_percent: float
    agent_steps: List[AgentStep]
    selected_files: List[FileScore]
    excluded_files: List[ExcludedFile]
    analysis: AnalysisContent
    llm_provider: str = "deterministic-fallback"

class HealthResponse(BaseModel):
    status: str = "ok"
    app: str = "ContextLens"
    version: str = "1.0.0"
    llm_enabled: bool = False
    llm_provider: Optional[str] = None
