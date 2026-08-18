# ContextLens

> **"Understand the context before you change the code."**

ContextLens is a high-precision, technical prototype demonstrating a context-aware AI coding workflow and context engineering pipeline. Instead of dumping entire repositories into an LLM context window or relying on naive semantic search, ContextLens scans the codebase, computes multi-signal relevance rankings, bounds the context budget, explains why files were selected vs. excluded, and generates evidence-grounded investigation plans.

---

## 1. What ContextLens Is

ContextLens is an agent architecture prototype showcasing how AI coding assistants can intelligently isolate the minimal, most relevant context slices required to solve a task.

The core execution flow is:

```mermaid
graph LR
    Task["Task Input"] --> Scan["Repository Scan"]
    Scan --> Rank["Multi-Signal Ranking (0-100)"]
    Rank --> Select["Context Selection & Bounding"]
    Select --> Explain["Context Explanation (Selected vs. Excluded)"]
    Explain --> Reason["Context-Bounded AI Reasoning"]
    Reason --> Result["Structured Diagnostic Plan"]
```

---

## 2. The Problem

Modern LLM-assisted coding faces three critical challenges:

1. **Context Bloat & Token Waste:** Passing entire repositories into the prompt inflates latency, explodes token costs, and degrades model attention.
2. **Hallucination from Missing Constraints:** When models are fed noisy or irrelevant files, they invent nonexistent functions and hallucinate architectural relationships.
3. **Lack of Explainability:** Developers do not know *why* an AI agent looked at certain files or *why* it ignored others.

ContextLens addresses these by making **context selection deterministic, transparent, and bounded**.

---

## 3. Architecture

```
ContextLens/
├── backend/
│   ├── demo_repository/      # Realistic mock commerce microservice (24 files, 6 dirs)
│   │   ├── src/
│   │   │   ├── checkout/     # controller.py, service.py, exceptions.py
│   │   │   ├── payment/      # client.py, transaction.py, gateway_mock.py
│   │   │   ├── auth/         # middleware.py, session.py, tokens.py
│   │   │   ├── db/           # connection.py, queries.py, models.py
│   │   │   ├── inventory/    # service.py, warehouse.py
│   │   │   └── utils/        # validation.py, logger.py, config.py, metrics.py
│   │   └── tests/            # checkout_test.py, payment_test.py, auth_test.py, inventory_test.py
│   ├── main.py               # FastAPI server & CORS
│   ├── agent.py              # Orchestrator & LLM / deterministic fallback engine
│   ├── context_ranker.py     # Multi-signal ranking algorithm & context builder
│   ├── repository.py         # AST symbol parser, token estimator, repo scanner
│   ├── models.py             # Pydantic schemas
│   ├── requirements.txt      # Python dependencies
│   └── test_backend.py       # Pytest suite
└── frontend/
    ├── src/
    │   ├── components/       # Header, TaskInput, AgentStatus, ContextPanel, FileInspector, etc.
    │   ├── services/api.ts   # API client (supports VITE_API_URL)
    │   ├── types.ts          # TypeScript interfaces
    │   ├── App.tsx           # Primary workspace layout
    │   └── index.css         # Tailwind dark theme developer-tool styling
    ├── package.json
    └── vite.config.ts
```

---

## 4. Context Ranking System

For each repository file, ContextLens calculates a transparent relevance score from **0 to 100** using 6 signals:

| Signal | Weight | Description |
|---|---|---|
| **Filename Match** | 22% | Exact/partial stem matches against task keywords (e.g. `checkout`, `payment`, `auth`). |
| **Directory / Path Relevance** | 16% | Domain module grouping (`src/checkout/`, `tests/`). |
| **Source Code Keywords** | 24% | Frequency and density of task terms and synonyms in file content. |
| **Symbol Relevance** | 18% | AST-extracted classes, functions, and method signatures matching task entities. |
| **Task Keyword Overlap** | 10% | Direct keyword overlap with user input. |
| **Two-Way Dependency Graph** | 15% | Direct caller/callee import links (e.g., `checkout/service.py` importing `payment/client.py`). |

### Selection vs. Exclusion
- **Selected Context:** High-confidence candidates meeting the threshold are packaged into a structured context payload (~1,280 tokens), achieving **~85% token reduction** from the full repository (~8,400 tokens).
- **Excluded Candidates:** Transparently documented in the UI with explicit reasons (e.g. *"Auth session store is not in checkout failure path"*), demonstrating intentional noise reduction.

---

## 5. Why a Controlled Repository?

ContextLens uses a realistic controlled mock repository (`demo-commerce`, 24 files across 6 core directories) because:
1. **Deterministic Benchmark:** Enables reproducible context ranking evaluation without external network variability.
2. **Real Failure Topologies:** Includes realistic cross-module dependencies (HTTP gateway timeouts, distributed inventory lock contention, JWT middleware, database queries).
3. **Zero Configuration Setup:** Runs locally out of the box with zero external database or cloud dependencies.

---

## 6. Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Backend Setup
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
Backend API will be available at: `http://localhost:8000`  
Interactive Swagger docs: `http://localhost:8000/docs`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend UI will be available at: `http://localhost:5173`

---

## 7. Environment Variables

### Backend (`backend/.env` - optional)
```bash
PORT=8000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Optional: ContextLens works out of the box with deterministic reasoning if omitted
# GEMINI_API_KEY=your_gemini_api_key_here
# OPENAI_API_KEY=your_openai_api_key_here
# ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

### Frontend (`frontend/.env` - optional)
```bash
VITE_API_URL=http://localhost:8000
```

---

## 8. Limitations

- **AST Depth:** Current symbol parser extracts classes, functions, and import statements; deeper dataflow taint analysis is not yet evaluated.
- **Single-Repository Focus:** Prototype is designed for single-repository context isolation rather than multi-repo federated codebases.
- **Heuristic Token Estimation:** Token counts use standard character-to-token heuristics (~3.8 chars/tok) clearly labeled as prototype estimates.

---

## 9. Future Work

- **Semantic Vector Embeddings:** Hybrid search combining lexical BM25/TF-IDF signals with dense code embeddings (e.g. CodeBERT).
- **Dynamic Execution Traces:** Incorporating live OpenTelemetry traces and stack traces into the context ranking weights.
- **Interactive Refactoring Diffs:** Generating automated code patches directly from the suggested action plan.
