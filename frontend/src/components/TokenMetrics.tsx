import React from 'react';
import { Cpu, Zap, ArrowDownRight, Scale, Gauge } from 'lucide-react';

interface TokenMetricsProps {
  totalRepoTokens: number;
  contextTokens: number;
  reductionPercent: number;
  filesScanned: number;
  filesSelected: number;
}

export const TokenMetrics: React.FC<TokenMetricsProps> = ({
  totalRepoTokens,
  contextTokens,
  reductionPercent,
  filesScanned,
  filesSelected
}) => {
  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl p-4 sm:p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between border-b border-border-subtle/80 pb-2.5">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Context Engineering Efficiency
          </h3>
        </div>
        <span className="text-[11px] font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/60">
          −{reductionPercent}% Token Reduction
        </span>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="p-2.5 bg-surface-300/70 border border-border-subtle/60 rounded-lg">
          <span className="text-[10px] uppercase text-slate-400 block">Total Repo Tokens</span>
          <span className="text-sm font-bold text-slate-200 mt-0.5 block">
            ~{totalRepoTokens.toLocaleString()}
          </span>
        </div>

        <div className="p-2.5 bg-surface-300/70 border border-border-subtle/60 rounded-lg">
          <span className="text-[10px] uppercase text-slate-400 block">Focused Context</span>
          <span className="text-sm font-bold text-cyan-300 mt-0.5 block">
            ~{contextTokens.toLocaleString()}
          </span>
        </div>

        <div className="p-2.5 bg-surface-300/70 border border-border-subtle/60 rounded-lg">
          <span className="text-[10px] uppercase text-slate-400 block">Files Filtered</span>
          <span className="text-sm font-bold text-slate-200 mt-0.5 block">
            {filesSelected} of {filesScanned}
          </span>
        </div>

        <div className="p-2.5 bg-surface-300/70 border border-border-subtle/60 rounded-lg">
          <span className="text-[10px] uppercase text-slate-400 block">Signal Precision</span>
          <span className="text-sm font-bold text-emerald-400 mt-0.5 block">
            6 Heuristics
          </span>
        </div>
      </div>

      {/* Visual Token Reduction Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-mono text-slate-400">
          <span>Context Window Utilization:</span>
          <span>
            {contextTokens} / {totalRepoTokens} tokens ({Math.round(100 - reductionPercent)}% payload size)
          </span>
        </div>
        <div className="w-full bg-surface-100 rounded-full h-2.5 overflow-hidden border border-border-subtle flex">
          <div
            className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.max(8, 100 - reductionPercent)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
