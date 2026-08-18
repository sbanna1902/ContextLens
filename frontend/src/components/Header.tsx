import React from 'react';
import { Layers, Sparkles, FolderGit2, Cpu, CheckCircle2, ShieldCheck } from 'lucide-react';
import { HealthResponse, RepositorySummary } from '../types';

interface HeaderProps {
  health: HealthResponse | null;
  repoSummary: RepositorySummary | null;
  onOpenRepoOverview: () => void;
}

export const Header: React.FC<HeaderProps> = ({ health, repoSummary, onOpenRepoOverview }) => {
  return (
    <header className="border-b border-border-subtle bg-surface-300/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Logo & Tagline */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-500/30 flex items-center justify-center text-accent-blue shadow-lg shadow-cyan-950/40">
            <Layers className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                ContextLens
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60 tracking-wider">
                  v1.0
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Understand the context before you change the code.
            </p>
          </div>
        </div>

        {/* Status Badges & Demo Repo Info */}
        <div className="flex items-center flex-wrap gap-2.5 text-xs">
          {/* Demo Repo Badge */}
          <button
            onClick={onOpenRepoOverview}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-100 hover:bg-surface-50 border border-border-subtle hover:border-border-muted transition-all group"
            title="Click to view repository structure"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="font-mono text-slate-300 font-medium">demo-commerce</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">
              {repoSummary ? `${repoSummary.total_files} files · ${repoSummary.total_directories} dirs` : '24 files'}
            </span>
          </button>

          {/* Reasoning Engine / LLM Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-200 border border-border-subtle text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-accent-emerald" />
            <span className="text-slate-400">Engine:</span>
            {health?.llm_enabled ? (
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Live LLM ({health.llm_provider})
              </span>
            ) : (
              <span className="text-cyan-300 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-cyan-400" /> Deterministic Fallback
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
