export interface FileMeta {
  path: string;
  directory: string;
  filename: string;
  extension: string;
  lines_of_code: number;
  estimated_tokens: number;
  symbols: string[];
  imports: string[];
}

export interface RepositorySummary {
  name: string;
  total_files: number;
  total_directories: number;
  total_lines: number;
  total_tokens: number;
  directories: string[];
  files: FileMeta[];
}

export interface FileScore {
  path: string;
  score: number;
  reason: string;
  estimated_tokens: number;
  lines_of_code: number;
  match_signals: Record<string, number>;
  matched_symbols: string[];
  content_snippet?: string;
  full_content?: string;
}

export interface ExcludedFile {
  path: string;
  score: number;
  reason: string;
  estimated_tokens: number;
}

export interface AgentStep {
  step_id: number;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  detail: string;
  timestamp_ms?: number;
}

export interface AnalysisContent {
  understanding: string;
  investigation: string[];
  evidence: string[];
  plan: string[];
  likely_files: string[];
  uncertainty_notes?: string;
}

export interface AnalyzeResponse {
  task: string;
  files_scanned: number;
  files_selected: number;
  total_repo_tokens: number;
  context_tokens: number;
  token_reduction_percent: number;
  agent_steps: AgentStep[];
  selected_files: FileScore[];
  excluded_files: ExcludedFile[];
  analysis: AnalysisContent;
  llm_provider: string;
}

export interface HealthResponse {
  status: string;
  app: string;
  version: string;
  llm_enabled: boolean;
  llm_provider?: string | null;
}
