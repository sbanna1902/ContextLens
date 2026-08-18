import React from 'react';
import { FileCode, Sparkles, CheckCircle, Eye, Hash, ArrowUpRight, BarChart2, Layers } from 'lucide-react';
import { FileScore } from '../types';

interface ContextPanelProps {
  selectedFiles: FileScore[];
  filesScanned: number;
  totalTokens: number;
  activeFilePath: string | null;
  onSelectFile: (file: FileScore) => void;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  selectedFiles,
  filesScanned,
  totalTokens,
  activeFilePath,
  onSelectFile,
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60';
    if (score >= 60) return 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60';
    if (score >= 40) return 'text-amber-400 bg-amber-950/60 border-amber-800/60';
    return 'text-slate-400 bg-slate-800 border-slate-700';
  };

  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl p-4 sm:p-5 shadow-xl glow-border-subtle flex flex-col h-full">
      {/* Header & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border-subtle/80">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Selected Context Slices
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Bounded candidate files prioritized for the reasoning layer.
          </p>
        </div>

        {/* Stats Summary Badges */}
        <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded bg-surface-100 border border-border-subtle text-slate-300">
            Scanned: <strong className="text-white">{filesScanned}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60">
            Selected: <strong className="text-cyan-200">{selectedFiles.length}</strong>
          </span>
          <span className="px-2 py-0.5 rounded bg-surface-100 border border-border-subtle text-slate-300">
            Est. tokens: <strong className="text-white">{totalTokens.toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {/* Selected Files List */}
      <div className="mt-3.5 space-y-2.5 flex-1 overflow-y-auto pr-1">
        {selectedFiles.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No files selected yet. Click "Analyze Context & Task" to begin.
          </div>
        ) : (
          selectedFiles.map((file, idx) => {
            const isSelected = activeFilePath === file.path;

            return (
              <div
                key={file.path}
                onClick={() => onSelectFile(file)}
                className={`p-3 rounded-lg border transition-all cursor-pointer group ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-600 ring-1 ring-cyan-500/30'
                    : 'bg-surface-300/60 border-border-subtle hover:border-slate-600 hover:bg-surface-100/60'
                }`}
              >
                {/* File Path & Score Pill */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileCode className={`w-4 h-4 flex-shrink-0 transition-colors ${isSelected ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'}`} />
                    <span className="text-xs font-mono font-medium text-slate-200 group-hover:text-cyan-200 truncate">
                      {file.path}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Score Badge */}
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border ${getScoreColor(file.score)}`}>
                      {file.score}%
                    </span>
                  </div>
                </div>

                {/* Selection Reason */}
                <p className="text-xs text-slate-300 mt-2 leading-relaxed pl-6">
                  {file.reason}
                </p>

                {/* Footer: Symbols & Tokens */}
                <div className="mt-2.5 pt-2 border-t border-border-subtle/40 flex items-center justify-between gap-2 text-[10px] font-mono text-slate-400 pl-6">
                  <div className="flex items-center gap-1.5 flex-wrap truncate">
                    {file.matched_symbols && file.matched_symbols.slice(0, 2).map((sym) => (
                      <span key={sym} className="px-1.5 py-0.5 rounded bg-surface-100 border border-border-subtle/80 text-slate-300">
                        {sym}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-cyan-400/90 font-medium">
                      ~{file.estimated_tokens} tokens
                    </span>
                    <span className="text-slate-500 group-hover:text-cyan-400 flex items-center gap-0.5">
                      <Eye className="w-3 h-3" /> Inspect
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Token Estimate Note */}
      <div className="mt-3 pt-2.5 border-t border-border-subtle/50 text-[10px] font-mono text-slate-500 text-right">
        * Estimated tokens (Prototype estimate based on ~3.8 chars/tok)
      </div>
    </div>
  );
};
