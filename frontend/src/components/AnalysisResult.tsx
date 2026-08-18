import React from 'react';
import { Sparkles, Brain, CheckSquare, Search, FileText, AlertTriangle, ShieldAlert, ArrowRight, ExternalLink } from 'lucide-react';
import { AnalysisContent, FileScore } from '../types';

interface AnalysisResultProps {
  analysis: AnalysisContent | null;
  llmProvider?: string;
  onSelectFilePath?: (path: string) => void;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({
  analysis,
  llmProvider,
  onSelectFilePath
}) => {
  if (!analysis) return null;

  const getConfidenceBadge = (text: string) => {
    if (text.includes('Most likely')) {
      return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60';
    } else if (text.includes('Needs verification')) {
      return 'bg-amber-950/70 text-amber-300 border-amber-800/60';
    }
    return 'bg-cyan-950/70 text-cyan-300 border-cyan-800/60';
  };

  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl p-4 sm:p-6 shadow-xl glow-border-subtle space-y-6">
      {/* Header & LLM Provider Tag */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/60">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100">
              Reasoning Layer Analysis
            </h2>
            <p className="text-xs text-slate-400">
              Synthesized exclusively from bounded repository context slices.
            </p>
          </div>
        </div>

        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-surface-100 border border-border-subtle text-slate-300 self-start sm:self-auto">
          Source: <strong className="text-cyan-400">{llmProvider || 'ContextLens Engine'}</strong>
        </span>
      </div>

      {/* 1. Understanding Section */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5" /> 1. Diagnostic Understanding
        </h3>
        <div className="p-3.5 bg-surface-300/80 border border-border-subtle/80 rounded-lg text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
          {analysis.understanding}
        </div>
      </section>

      {/* 2. Investigation Steps */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" /> 2. Investigation Findings & Focus Areas
        </h3>
        <div className="space-y-2">
          {analysis.investigation.map((step, idx) => (
            <div
              key={idx}
              className="p-3 bg-surface-300/50 border border-border-subtle/60 rounded-lg flex items-start gap-3 text-xs text-slate-200 leading-relaxed"
            >
              <span className="w-5 h-5 rounded bg-surface-100 border border-border-subtle font-mono text-[11px] font-semibold text-cyan-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div className="flex-1 font-sans">{step}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Evidence from Selected Context */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
          <CheckSquare className="w-3.5 h-3.5" /> 3. Context Evidence & Citations
        </h3>
        <div className="space-y-2">
          {analysis.evidence.map((item, idx) => {
            const splitIdx = item.indexOf(':');
            const filePart = splitIdx !== -1 ? item.substring(0, splitIdx).trim() : '';
            const descPart = splitIdx !== -1 ? item.substring(splitIdx + 1).trim() : item;

            return (
              <div
                key={idx}
                className="p-3 bg-surface-300/50 border border-border-subtle/60 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 flex-shrink-0" />
                  <div className="space-y-0.5 min-w-0">
                    {filePart && (
                      <span className="font-mono text-cyan-300 font-medium block">
                        {filePart}
                      </span>
                    )}
                    <span className="text-slate-300 font-sans">{descPart}</span>
                  </div>
                </div>

                {filePart && onSelectFilePath && (
                  <button
                    onClick={() => onSelectFilePath(filePart)}
                    className="self-end sm:self-center px-2 py-1 bg-surface-100 hover:bg-surface-50 text-[11px] text-slate-300 hover:text-cyan-300 rounded border border-border-subtle flex items-center gap-1 font-mono transition-colors"
                  >
                    View Source <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Suggested Implementation / Fix Plan */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> 4. Suggested Action Plan
        </h3>
        <div className="p-4 bg-emerald-950/15 border border-emerald-900/30 rounded-lg space-y-2.5">
          {analysis.plan.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 font-sans leading-relaxed">
              <span className="text-emerald-400 font-mono font-bold mt-0.5">•</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Likely Files Involved */}
      <section className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-cyan-400" /> 5. Files Likely Involved
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {analysis.likely_files.map((fileEntry, idx) => (
            <div
              key={idx}
              className="p-2.5 bg-surface-300/60 border border-border-subtle/80 rounded-lg flex items-center justify-between gap-2 font-mono text-xs"
            >
              <span className="text-slate-200 truncate">{fileEntry}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Uncertainty & Bounded Scope Disclaimer */}
      {analysis.uncertainty_notes && (
        <div className="p-3 bg-surface-300/30 border border-border-subtle/50 rounded-lg text-[11px] text-slate-400 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400/80 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-300">Context Boundary: </strong>
            {analysis.uncertainty_notes}
          </div>
        </div>
      )}
    </div>
  );
};
