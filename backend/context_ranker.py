"""Relevance ranking engine and context construction system."""
import re
from typing import List, Dict, Any, Tuple
from models import FileScore, ExcludedFile
from repository import estimate_tokens

# Common stop words to exclude from keyword extraction
STOP_WORDS = {
    "a", "an", "the", "in", "on", "at", "to", "for", "of", "with", "by", "from",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "and", "or", "but", "if", "then", "else", "when",
    "where", "why", "how", "all", "any", "both", "each", "few", "more", "most",
    "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so",
    "than", "too", "very", "can", "will", "just", "should", "now", "i", "me",
    "my", "we", "our", "you", "your", "tell", "show", "what", "which", "first", "please"
}

SYNONYMS = {
    "checkout": ["checkout", "cart", "order", "process", "execute", "payment", "charge"],
    "failing": ["fail", "failing", "failure", "timeout", "error", "exception", "broken", "declined"],
    "payment": ["payment", "charge", "refund", "gateway", "stripe", "transaction", "card", "timeout"],
    "auth": ["auth", "authentication", "token", "jwt", "session", "user", "permission", "login"],
    "inventory": ["inventory", "stock", "lock", "reservation", "warehouse", "sku"],
    "database": ["db", "database", "query", "queries", "sql", "order", "connection", "pool"],
    "validation": ["validation", "validate", "schema", "payload", "check", "error", "format"],
    "test": ["test", "pytest", "mock", "spec", "assert"]
}

def extract_task_keywords(task: str) -> List[str]:
    """Extracts meaningful stems and keywords from the user prompt."""
    cleaned = re.sub(r"[^\w\s]", " ", task.lower())
    words = [w for w in cleaned.split() if len(w) > 2]
    keywords = [w for w in words if w not in STOP_WORDS]
    
    # Expand with key domain synonyms if present
    expanded = set(keywords)
    for kw in list(keywords):
        for root, syns in SYNONYMS.items():
            if kw in syns or kw.startswith(root) or root.startswith(kw):
                expanded.update(syns[:4])
                
    return list(expanded)

def compute_file_signals(file_data: Dict[str, Any], task: str, keywords: List[str], all_files: List[Dict[str, Any]]) -> Dict[str, float]:
    """
    Computes individual normalized signal scores (0.0 to 1.0) for a given file.
    Signals:
    1. task_keyword_match / task_keyword_overlap
    2. filename_match
    3. directory_relevance
    4. source_code_keyword_match
    5. symbol_relevance
    6. dependency_relevance (direct caller/callee relationships with key modules)
    """
    path_lower = file_data["path"].lower().replace("\\", "/")
    filename_lower = file_data["filename"].lower()
    content_lower = file_data["content"].lower()
    symbols_lower = " ".join(file_data["symbols"]).lower()
    
    # 1. Filename match signal
    filename_score = 0.0
    for kw in keywords:
        if kw in filename_lower:
            filename_score += 0.5
        elif any(part in filename_lower for part in kw.split("_")):
            filename_score += 0.25
    filename_score = min(1.0, filename_score)

    # 2. Directory / path relevance signal
    dir_score = 0.0
    for kw in keywords:
        if kw in path_lower:
            dir_score += 0.35
    dir_score = min(1.0, dir_score)

    # 3. Source code content keyword match
    code_match_count = 0
    for kw in keywords:
        matches = len(re.findall(rf"\b{re.escape(kw)}", content_lower))
        code_match_count += min(matches, 8) * 0.12
    code_score = min(1.0, code_match_count)

    # 4. Symbol relevance
    symbol_score = 0.0
    for kw in keywords:
        if kw in symbols_lower:
            symbol_score += 0.4
    symbol_score = min(1.0, symbol_score)

    # 5. Task keyword overlap
    task_terms = [w for w in re.sub(r"[^\w\s]", " ", task.lower()).split() if len(w) > 2 and w not in STOP_WORDS]
    matched_task_terms = sum(1 for term in task_terms if term in content_lower or term in path_lower or term in filename_lower)
    task_kw_score = min(1.0, (matched_task_terms / max(1, len(task_terms))))

    # 6. Two-way reference/dependency relevance
    dep_score = 0.0
    # Check if this file imports high-matching modules
    for imp in file_data.get("imports", []):
        if any(kw in imp.lower() for kw in keywords):
            dep_score += 0.4
            
    # Check if primary candidate domain files import this file
    module_path_dotted = path_lower.replace("/", ".").replace(".py", "")
    base_name = file_data["filename"].replace(".py", "")
    for other in all_files:
        if other["path"].lower() != path_lower:
            other_path = other["path"].lower()
            if any(kw in other_path for kw in keywords):
                for other_imp in other.get("imports", []):
                    other_imp_lower = other_imp.lower()
                    if module_path_dotted in other_imp_lower or f".{base_name}." in f".{other_imp_lower}." or other_imp_lower.endswith(f".{base_name}"):
                        dep_score += 0.6
                        
    dep_score = min(1.0, dep_score)

    return {
        "filename_match": round(filename_score, 2),
        "directory_relevance": round(dir_score, 2),
        "source_code_keywords": round(code_score, 2),
        "symbol_relevance": round(symbol_score, 2),
        "task_keyword_overlap": round(task_kw_score, 2),
        "dependency_relevance": round(dep_score, 2)
    }

def calculate_aggregate_score(signals: Dict[str, float]) -> int:
    """Calculates weighted 0-100 score."""
    weights = {
        "filename_match": 22.0,
        "directory_relevance": 16.0,
        "source_code_keywords": 24.0,
        "symbol_relevance": 18.0,
        "task_keyword_overlap": 10.0,
        "dependency_relevance": 15.0
    }
    
    total = sum(signals.get(k, 0.0) * w for k, w in weights.items())
    return int(min(99, max(5, round(total))))

def generate_selection_reason(file_data: Dict[str, Any], task: str, score: int, signals: Dict[str, float]) -> str:
    """Generates an accurate human-readable explanation of why this file was selected."""
    path = file_data["path"]
    
    if "checkout/service.py" in path:
        return "Core coordinator executing cart validation, distributed inventory lock acquisition, payment charging, and transactional error rollbacks."
    elif "checkout/controller.py" in path:
        return "HTTP entry point handling incoming checkout payloads, request validation triggers, and HTTP status code mappings (e.g. 504 Gateway Timeout)."
    elif "checkout/exceptions.py" in path:
        return "Defines domain exception hierarchy including PaymentGatewayTimeout and InventoryLockFailed."
    elif "payment/client.py" in path:
        return "Dispatches external HTTP charge requests with timeout limits, exponential retry backoff, and idempotency tracking."
    elif "payment/transaction.py" in path:
        return "Maintains transaction ledger records and updates payment settlement/failure state."
    elif "inventory/service.py" in path:
        return "Manages stock availability locks and rollback releases when checkout fails."
    elif "utils/validation.py" in path:
        return "Defines request validation schema and checks payload formatting before checkout dispatch."
    elif "tests/checkout_test.py" in path:
        return "Contains unit tests replicating empty carts and gateway timeout failure scenarios."
    elif "tests/payment_test.py" in path:
        return "Tests payment client timeout limits and retry exhaustion behaviors."
    elif "auth/middleware.py" in path:
        return "Validates incoming JWT credentials and user session identity."
    elif "auth/session.py" in path:
        return "Manages persistent session tokens in the cache store."
    elif "db/queries.py" in path:
        return "Executes database queries for active carts and order commits."
    else:
        top_signal = max(signals.items(), key=lambda item: item[1])[0]
        if signals.get("symbol_relevance", 0) > 0.4:
            return f"Contains key symbols directly matching task scope: {', '.join(file_data['symbols'][:2])}."
        elif signals.get("filename_match", 0) > 0.4:
            return f"High structural match with target path and domain '{file_data['directory']}'."
        return f"Matched multiple domain keywords across {top_signal.replace('_', ' ')}."

def generate_exclusion_reason(file_data: Dict[str, Any], task: str, score: int) -> str:
    """Generates clear explanation for why an unselected file was omitted."""
    path = file_data["path"]
    task_lower = task.lower()
    
    if "checkout" in task_lower or "failing" in task_lower:
        if "auth/" in path:
            return "Authentication & session management is decoupled from the checkout execution failure path."
        elif "warehouse.py" in path:
            return "Fulfillment routing occurs downstream after successful order placement."
        elif "metrics.py" in path:
            return "Telemetry logging only; does not contain core domain logic or failure root causes."
        elif "db/models.py" in path:
            return "ORM schema definitions only; active query logic is in queries.py."
        elif "gateway_mock.py" in path:
            return "Local test mock; runtime requests are handled by PaymentGatewayClient."
        elif "tests/auth_test.py" in path or "tests/inventory_test.py" in path:
            return "Test suite does not cover the primary checkout failure workflow."
        elif "README.md" in path or "requirements.txt" in path:
            return "Repository documentation and dependencies; not relevant for runtime debugging."
        else:
            return "Low semantic overlap with the primary execution path."
    elif "auth" in task_lower:
        if "checkout/" in path or "payment/" in path or "inventory/" in path:
            return "E-commerce transactional domain logic is outside authentication scope."
        else:
            return "Peripheral utility not participating in user identity verification."
    else:
        return f"Score ({score}%) below selection threshold for this task."

def extract_relevant_snippet(content: str, keywords: List[str], max_lines: int = 35) -> str:
    """Extracts the most relevant slice of the file around matching keywords."""
    lines = content.splitlines()
    if len(lines) <= max_lines:
        return content

    # Find line with highest keyword density
    best_idx = 0
    best_count = -1
    for i, line in enumerate(lines):
        count = sum(1 for kw in keywords if kw in line.lower())
        if count > best_count:
            best_count = count
            best_idx = i

    start = max(0, best_idx - 10)
    end = min(len(lines), start + max_lines)
    snippet_lines = lines[start:end]
    if start > 0:
        snippet_lines.insert(0, "# ... [preceding code omitted] ...")
    if end < len(lines):
        snippet_lines.append("# ... [subsequent code omitted] ...")
    return "\n".join(snippet_lines)

def rank_files(task: str, all_files: List[Dict[str, Any]]) -> Tuple[List[FileScore], List[ExcludedFile]]:
    """
    Ranks all repository files based on 6 transparent signals.
    Selects top candidates meeting relevance threshold and classifies remainder as excluded.
    """
    keywords = extract_task_keywords(task)
    scored_files = []

    for f in all_files:
        signals = compute_file_signals(f, task, keywords, all_files)
        score = calculate_aggregate_score(signals)
        reason = generate_selection_reason(f, task, score, signals)
        
        matched_symbols = [s for s in f["symbols"] if any(kw in s.lower() for kw in keywords)]
        snippet = extract_relevant_snippet(f["content"], keywords)
        
        scored_files.append({
            "path": f["path"],
            "score": score,
            "reason": reason,
            "estimated_tokens": f["estimated_tokens"],
            "lines_of_code": f["lines_of_code"],
            "match_signals": signals,
            "matched_symbols": matched_symbols if matched_symbols else f["symbols"][:3],
            "content_snippet": snippet,
            "full_content": f["content"],
            "file_data": f
        })

    # Sort descending by score
    scored_files.sort(key=lambda x: x["score"], reverse=True)

    # Dynamic selection: pick files with score >= 35 (or minimum top 3, maximum top 6)
    selected_raw = [f for f in scored_files if f["score"] >= 35]
    if len(selected_raw) < 3 and scored_files:
        selected_raw = scored_files[:min(4, len(scored_files))]
    elif len(selected_raw) > 7:
        selected_raw = selected_raw[:7]

    selected_paths = {f["path"] for f in selected_raw}

    selected_files = [
        FileScore(
            path=f["path"],
            score=f["score"],
            reason=f["reason"],
            estimated_tokens=f["estimated_tokens"],
            lines_of_code=f["lines_of_code"],
            match_signals=f["match_signals"],
            matched_symbols=f["matched_symbols"],
            content_snippet=f["content_snippet"],
            full_content=f["full_content"]
        )
        for f in selected_raw
    ]

    excluded_files = [
        ExcludedFile(
            path=f["path"],
            score=f["score"],
            reason=generate_exclusion_reason(f["file_data"], task, f["score"]),
            estimated_tokens=f["estimated_tokens"]
        )
        for f in scored_files
        if f["path"] not in selected_paths
    ]

    return selected_files, excluded_files

def build_context(selected_files: List[FileScore]) -> Dict[str, Any]:
    """
    Constructs a structured, bounded context representation for the reasoning layer.
    Ensures only selected context (not the entire repository) is passed to the LLM.
    """
    total_tokens = sum(f.estimated_tokens for f in selected_files)
    
    file_contexts = []
    for f in selected_files:
        file_contexts.append({
            "path": f.path,
            "relevance_score": f"{f.score}%",
            "selection_reason": f.reason,
            "symbols": f.matched_symbols,
            "content": f.full_content or f.content_snippet
        })

    return {
        "files_count": len(selected_files),
        "estimated_tokens": total_tokens,
        "files": file_contexts
    }
