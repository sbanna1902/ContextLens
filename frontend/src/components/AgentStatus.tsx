import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2, Workflow, ArrowRight, Zap } from 'lucide-react';
import { AgentStep } from '../types';

interface AgentStatusProps {
  steps?: AgentStep[];
  isLoading: boolean;
}

const DEFAULT_PIPELINE: AgentStep[] = [
  { step_id: 1, name: "Repository Indexed", status: "completed", detail: "Scanned and structured AST symbols across 24 files" },
  { step_id: 2, name: "Task Understood", status: "completed", detail: "Extracted keywords, domain intent, and target entities" },
  { step_id: 3, name: "Files Scanned", status: "completed", detail: "Evaluated 6 heuristic signals across all repository modules" },
  { step_id: 4, name: "Relevant Files Ranked", status: "completed", detail: "Assigned 0-100 relevance scores and sorted candidates" },
  { step_id: 5, name: "Context Constructed", status: "completed", detail: "Bounded context window with estimated token budget" },
  { step_id: 6, name: "Analysis Generated", status: "completed", detail: "Synthesized evidence-backed investigation & implementation plan" },
];

export const AgentStatus: React.FC<AgentStatusProps> = ({ steps, isLoading }) => {
  const [animatedStep, setAnimatedStep] = useState<number>(0);

  // Sequential loading step advancement during active API request
  useEffect(() => {
    if (isLoading) {
      setAnimatedStep(1);
      const timer1 = setTimeout(() => setAnimatedStep(2), 250);
      const timer2 = setTimeout(() => setAnimatedStep(3), 500);
      const timer3 = setTimeout(() => setAnimatedStep(4), 750);
      const timer4 = setTimeout(() => setAnimatedStep(5), 1000);
      const timer5 = setTimeout(() => setAnimatedStep(6), 1300);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
        clearTimeout(timer4);
        clearTimeout(timer5);
      };
    } else if (steps && steps.length > 0) {
      setAnimatedStep(6);
    }
  }, [isLoading, steps]);

  const pipeline = (steps && steps.length > 0) ? steps : DEFAULT_PIPELINE;

  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl p-4 sm:p-5 shadow-lg">
      <div className="flex items-center justify-between mb-3 border-b border-border-subtle/60 pb-2.5">
        <div className="flex items-center gap-2">
          <Workflow className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Agent Workflow Pipeline
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          {isLoading ? (
            <span className="flex items-center gap-1 text-cyan-400 font-medium animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" /> Executing Pipeline...
            </span>
          ) : steps && steps.length > 0 ? (
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Pipeline Completed
            </span>
          ) : (
            <span className="text-slate-500">Ready to execute</span>
          )}
        </div>
      </div>

      {/* Steps List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {pipeline.map((step, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = !isLoading && steps && steps.length > 0 || (isLoading && animatedStep > stepNumber);
          const isCurrent = isLoading && animatedStep === stepNumber;
          const isPending = !isCompleted && !isCurrent;

          return (
            <div
              key={step.name}
              className={`p-2.5 rounded-lg border transition-all ${
                isCompleted
                  ? 'bg-surface-300/80 border-emerald-900/40 text-slate-200'
                  : isCurrent
                  ? 'bg-cyan-950/40 border-cyan-700/60 text-cyan-200 ring-1 ring-cyan-500/20'
                  : 'bg-surface-300/30 border-border-subtle/50 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex-shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-600" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-medium truncate ${isCompleted ? 'text-slate-200' : isCurrent ? 'text-cyan-300 font-semibold' : 'text-slate-400'}`}>
                      {step.name}
                    </span>
                    {step.timestamp_ms !== undefined && (
                      <span className="text-[10px] font-mono text-slate-500">
                        {step.timestamp_ms}ms
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                    {step.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
