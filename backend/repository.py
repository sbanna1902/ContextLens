"""Repository scanner, AST symbol extractor, and token estimator."""
import os
import ast
import re
from pathlib import Path
from typing import List, Dict, Any, Optional
from models import FileMeta, RepositorySummary

DEMO_REPO_DIR = Path(__file__).parent / "demo_repository"

def estimate_tokens(text: str) -> int:
    """
    Standard character-to-token heuristic (approximately ~3.8 chars per token for code).
    Clearly presented in the UI as 'Estimated tokens (Prototype estimate)'.
    """
    if not text:
        return 0
    # Average token length across code / json / markdown is ~3.8 chars
    return max(1, int(len(text) / 3.8))

def extract_symbols_and_imports(content: str, filename: str) -> tuple[List[str], List[str]]:
    """Extracts classes, functions, and import references using AST for Python files."""
    symbols = []
    imports = []
    
    if filename.endswith(".py"):
        try:
            tree = ast.parse(content)
            for node in ast.walk(tree):
                if isinstance(node, ast.ClassDef):
                    symbols.append(f"class {node.name}")
                elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    symbols.append(f"def {node.name}")
                elif isinstance(node, ast.Import):
                    for alias in node.names:
                        imports.append(alias.name)
                elif isinstance(node, ast.ImportFrom):
                    module = node.module or ""
                    for alias in node.names:
                        imports.append(f"{module}.{alias.name}" if module else alias.name)
        except Exception:
            # Fallback regex for non-standard or partial syntax
            func_matches = re.findall(r"(?:async\s+)?def\s+([a-zA-Z0-9_]+)\s*\(", content)
            class_matches = re.findall(r"class\s+([a-zA-Z0-9_]+)", content)
            symbols = [f"class {c}" for c in class_matches] + [f"def {f}" for f in func_matches]
    elif filename.endswith(".md"):
        headers = re.findall(r"^#+\s+(.+)$", content, re.MULTILINE)
        symbols = [f"section: {h.strip()}" for h in headers[:5]]

    return symbols, imports

class RepositoryService:
    def __init__(self, root_dir: Path = DEMO_REPO_DIR):
        self.root_dir = root_dir.resolve()
        self._file_cache: Dict[str, Dict[str, Any]] = {}
        self.refresh_index()

    def refresh_index(self):
        """Scans directory tree and caches file metadata & contents."""
        self._file_cache.clear()
        
        if not self.root_dir.exists():
            return

        for root, dirs, files in os.walk(self.root_dir):
            # Ignore hidden dirs or pycache
            dirs[:] = [d for d in dirs if not d.startswith(".") and d != "__pycache__"]
            
            for file in files:
                if file.startswith(".") or file.endswith(".pyc"):
                    continue
                    
                full_path = Path(root) / file
                rel_path = full_path.relative_to(self.root_dir).as_posix()
                
                try:
                    content = full_path.read_text(encoding="utf-8", errors="replace")
                except Exception:
                    content = ""
                    
                lines = content.splitlines()
                symbols, imports = extract_symbols_and_imports(content, file)
                token_count = estimate_tokens(content)
                
                directory = str(Path(rel_path).parent).replace("\\", "/")
                if directory == ".":
                    directory = "root"

                self._file_cache[rel_path] = {
                    "path": rel_path,
                    "directory": directory,
                    "filename": file,
                    "extension": Path(file).suffix.lstrip("."),
                    "lines_of_code": len(lines),
                    "estimated_tokens": token_count,
                    "symbols": symbols,
                    "imports": imports,
                    "content": content
                }

    def get_all_files(self) -> List[Dict[str, Any]]:
        """Returns all indexed files."""
        if not self._file_cache:
            self.refresh_index()
        return list(self._file_cache.values())

    def get_file(self, path: str) -> Optional[Dict[str, Any]]:
        """Returns metadata and content for a given path."""
        return self._file_cache.get(path.replace("\\", "/"))

    def get_summary(self) -> RepositorySummary:
        """Returns high-level repository summary."""
        files = self.get_all_files()
        directories = sorted(list(set(f["directory"] for f in files)))
        total_lines = sum(f["lines_of_code"] for f in files)
        total_tokens = sum(f["estimated_tokens"] for f in files)
        
        file_metas = [
            FileMeta(
                path=f["path"],
                directory=f["directory"],
                filename=f["filename"],
                extension=f["extension"],
                lines_of_code=f["lines_of_code"],
                estimated_tokens=f["estimated_tokens"],
                symbols=f["symbols"],
                imports=f["imports"]
            )
            for f in files
        ]

        return RepositorySummary(
            name="demo-commerce",
            total_files=len(files),
            total_directories=len(directories),
            total_lines=total_lines,
            total_tokens=total_tokens,
            directories=directories,
            files=file_metas
        )

# Global repository instance
repo_service = RepositoryService()
