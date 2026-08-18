import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { RepoOverview } from './components/RepoOverview';
import { TaskInput } from './components/TaskInput';
import { AgentStatus } from './components/AgentStatus';
import { ContextPanel } from './components/ContextPanel';
import { ExcludedFiles } from './components/ExcludedFiles';
import { FileInspector } from './components/FileInspector';
import { AnalysisResult } from './components/AnalysisResult';
import { TokenMetrics } from './components/TokenMetrics';
import { fetchHealth, fetchRepository, analyzeTask } from './services/api';
import { HealthResponse, RepositorySummary, AnalyzeResponse, FileScore, FileMeta } from './types';
import { Terminal, Shield, Layers, HelpCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [task, setTask] = useState<string>(
    "Find why checkout requests are failing and suggest where I should investigate first."
  );
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [repoSummary, setRepoSummary] = useState<RepositorySummary | null>(null);
  const [analyzeResponse, setAnalyzeResponse] = useState<AnalyzeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Inspection & Repo modals
  const [inspectedFile, setInspectedFile] = useState<FileScore | null>(null);
  const [isRepoOverviewOpen, setIsRepoOverviewOpen] = useState<boolean>(false);

  // Initial load
  useEffect(() => {
    async function init() {
      try {
        const [healthData, repoData] = await Promise.all([
          fetchHealth().catch(() => ({
            status: "offline",
            app: "ContextLens",
            version: "1.0.0",
            llm_enabled: false,
            llm_provider: "deterministic-fallback"
          })),
          fetchRepository().catch(() => null)
        ]);
        setHealth(healthData);
        setRepoSummary(repoData);

        // Run default task analysis on load
        handleAnalyze(task);
      } catch (err: any) {
        console.warn("Initial load warning:", err);
      }
    }
    init();
  }, []);

  const handleAnalyze = async (taskText: string) => {
    if (!taskText.trim()) {
      setError("Please enter a coding task or bug description.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await analyzeTask(taskText.trim());
      setAnalyzeResponse(response);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err.message || "Failed to analyze repository context. Is the backend server running?");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInspectFile = (file: FileScore) => {
    setInspectedFile(file);
  };

  const handleInspectFilePath = (filePath: string) => {
    if (!analyzeResponse) return;
    const found = analyzeResponse.selected_files.find(f => f.path === filePath);
    if (found) {
      setInspectedFile(found);
    } else {
      // Create minimal FileScore for inspection
      const excludedFound = analyzeResponse.excluded_files.find(f => f.path === filePath);
      if (excludedFound) {
        setInspectedFile({
          path: excludedFound.path,
          score: excludedFound.score,
          reason: excludedFound.reason,
          estimated_tokens: excludedFound.estimated_tokens,
          lines_of_code: 0,
          match_signals: {},
          matched_symbols: [],
          content_snippet: "# Selected from repository explorer",
        });
      }
    }
  };

  const handleSelectFromRepoExplorer = (meta: FileMeta) => {
    if (analyzeResponse) {
      const selectedMatch = analyzeResponse.selected_files.find(f => f.path === meta.path);
      if (selectedMatch) {
        setInspectedFile(selectedMatch);
        return;
      }
    }
    setInspectedFile({
      path: meta.path,
      score: 50,
      reason: "Inspected directly from repository tree overview.",
      estimated_tokens: meta.estimated_tokens,
      lines_of_code: meta.lines_of_code,
      match_signals: {},
      matched_symbols: meta.symbols,
      content_snippet: undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background text-slate-200 flex flex-col selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Top Navigation Header */}
      <Header
        health={health}
        repoSummary={repoSummary}
        onOpenRepoOverview={() => setIsRepoOverviewOpen(true)}
      />

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Task Input Section */}
        <TaskInput
          task={task}
          onChangeTask={setTask}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          error={error}
        />

        {/* Agent Workflow Execution Status */}
        <AgentStatus
          steps={analyzeResponse?.agent_steps}
          isLoading={isLoading}
        />

        {/* Efficiency Metrics Card (if response available) */}
        {analyzeResponse && (
          <TokenMetrics
            totalRepoTokens={analyzeResponse.total_repo_tokens}
            contextTokens={analyzeResponse.context_tokens}
            reductionPercent={analyzeResponse.token_reduction_percent}
            filesScanned={analyzeResponse.files_scanned}
            filesSelected={analyzeResponse.files_selected}
          />
        )}

        {/* Dual Panel Split Workspace: Left = Context & Selection, Right = Reasoning Result */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Context Slices & Excluded Files (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <ContextPanel
              selectedFiles={analyzeResponse?.selected_files || []}
              filesScanned={analyzeResponse?.files_scanned || (repoSummary?.total_files || 24)}
              totalTokens={analyzeResponse?.context_tokens || 0}
              activeFilePath={inspectedFile?.path || null}
              onSelectFile={handleInspectFile}
            />

            <ExcludedFiles
              excludedFiles={analyzeResponse?.excluded_files || []}
            />
          </div>

          {/* Right Column: Reasoning Layer Analysis Output (7 cols) */}
          <div className="lg:col-span-7">
            {analyzeResponse?.analysis ? (
              <AnalysisResult
                analysis={analyzeResponse.analysis}
                llmProvider={analyzeResponse.llm_provider}
                onSelectFilePath={handleInspectFilePath}
              />
            ) : (
              <div className="bg-surface-200 border border-border-subtle rounded-xl p-10 text-center shadow-lg text-slate-500">
                <Terminal className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-300">Awaiting Analysis</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Click "Analyze Context & Task" above to initiate repository scanning, relevance ranking, and bounded AI reasoning.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle/60 py-4 text-center text-xs text-slate-400 bg-surface-300/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-mono text-[11px]">
            ContextLens · Context Engineering & Agent Architecture Prototype
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Vercel & Render Ready · Zero-Config Fallback
          </span>
        </div>
      </footer>

      {/* File Inspector Modal / Drawer */}
      <FileInspector
        file={inspectedFile}
        onClose={() => setInspectedFile(null)}
      />

      {/* Repository Tree Overview Modal */}
      <RepoOverview
        summary={repoSummary}
        isOpen={isRepoOverviewOpen}
        onClose={() => setIsRepoOverviewOpen(false)}
        onSelectFile={handleSelectFromRepoExplorer}
      />
    </div>
  );
};
