import React, { useState, useEffect } from 'react';
import { Play, Sparkles, AlertCircle, Terminal, CornerDownLeft } from 'lucide-react';

interface TaskInputProps {
  task: string;
  onChangeTask: (task: string) => void;
  onAnalyze: (task: string) => void;
  isLoading: boolean;
  error: string | null;
}

const EXAMPLE_TASKS = [
  {
    label: "Checkout Failures",
    prompt: "Find why checkout requests are failing and suggest where I should investigate first.",
    tag: "Root Cause Diagnosis"
  },
  {
    label: "Authentication Flow",
    prompt: "Find the authentication flow and how user sessions and JWT tokens are validated.",
    tag: "Architecture Discovery"
  },
  {
    label: "Checkout Validation",
    prompt: "Where should I add checkout validation to enforce address and card format checks?",
    tag: "Feature Insertion"
  },
  {
    label: "Inventory Contention",
    prompt: "Investigate inventory lock contention and stock release rollback during checkout timeouts.",
    tag: "Concurrency & Lock Review"
  }
];

export const TaskInput: React.FC<TaskInputProps> = ({
  task,
  onChangeTask,
  onAnalyze,
  isLoading,
  error
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !isLoading && task.trim()) {
      e.preventDefault();
      onAnalyze(task);
    }
  };

  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl p-4 sm:p-5 shadow-xl glow-border-subtle">
      {/* Panel Title & Prompt Label */}
      <div className="flex items-center justify-between mb-2.5">
        <label htmlFor="task-prompt" className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          Coding Task or Investigation Target
        </label>
        <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
          Press <kbd className="px-1.5 py-0.5 rounded bg-surface-100 border border-border-subtle text-slate-300 text-[10px]">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-surface-100 border border-border-subtle text-slate-300 text-[10px]">Enter</kbd> to analyze
        </span>
      </div>

      {/* Main Textarea */}
      <div className="relative">
        <textarea
          id="task-prompt"
          rows={3}
          value={task}
          onChange={(e) => onChangeTask(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Describe your coding task, bug investigation, or architecture question..."
          className="w-full bg-surface-300 border border-border-subtle focus:border-cyan-500/80 rounded-lg p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/30 transition-all font-mono leading-relaxed resize-y min-h-[84px]"
        />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mt-3 p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg flex items-start gap-2.5 text-xs text-rose-300 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold text-rose-200">Execution Error: </span>
            {error}
          </div>
        </div>
      )}

      {/* Presets & Action Footer */}
      <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border-subtle/50">
        {/* Preset Prompt Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Presets:</span>
          {EXAMPLE_TASKS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isLoading}
              onClick={() => onChangeTask(preset.prompt)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-all border font-mono ${
                task === preset.prompt
                  ? 'bg-cyan-950/80 text-cyan-300 border-cyan-700/60 shadow-sm'
                  : 'bg-surface-100 text-slate-300 border-border-subtle hover:border-slate-600 hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={isLoading || !task.trim()}
          onClick={() => onAnalyze(task)}
          className={`flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-xs font-semibold transition-all shadow-md ${
            isLoading || !task.trim()
              ? 'bg-surface-100 text-slate-500 border border-border-subtle cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-cyan-950/50 hover:shadow-lg active:scale-[0.98]'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing Context...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Analyze Context & Task</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
