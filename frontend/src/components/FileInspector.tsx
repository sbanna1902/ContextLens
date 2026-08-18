import React from 'react';
import { X, FileCode, CheckCircle2, Code2, Tag, Layers, Sparkles, Hash } from 'lucide-react';
import { FileScore } from '../types';

interface FileInspectorProps {
  file: FileScore | null;
  onClose: () => void;
}

export const FileInspector: React.FC<FileInspectorProps> = ({ file, onClose }) => {
  if (!file) return null;

  const content = file.full_content || file.content_snippet || '# Content preview unavailable';
  const lines = content.split('\n');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-surface-200 border border-border-muted rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden glow-border">
        {/* Header */}
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-100/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800/60 text-cyan-400">
              <FileCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-mono font-bold text-white truncate">
                  {file.path}
                </h3>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700/60">
                  {file.score}% match
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {file.lines_of_code || lines.length} lines · ~{file.estimated_tokens} estimated tokens
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Selection Reason Box */}
          <div className="p-3.5 bg-surface-300/80 border border-border-subtle rounded-lg">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Selection Rationale
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-sans">
              {file.reason}
            </p>
          </div>

          {/* Matched Symbols & Signals Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Matched Symbols */}
            <div className="p-3 bg-surface-300/40 border border-border-subtle/70 rounded-lg">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" /> Extracted Symbols
              </div>
              <div className="flex flex-wrap gap-1.5">
                {file.matched_symbols && file.matched_symbols.length > 0 ? (
                  file.matched_symbols.map(sym => (
                    <span key={sym} className="px-2 py-1 rounded bg-surface-100 border border-border-subtle text-[11px] font-mono text-cyan-300">
                      {sym}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 italic">No specific symbols isolated</span>
                )}
              </div>
            </div>

            {/* Signal Weights Breakdown */}
            <div className="p-3 bg-surface-300/40 border border-border-subtle/70 rounded-lg">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" /> Signal Breakdown
              </div>
              <div className="space-y-1.5 text-[11px] font-mono">
                {file.match_signals && Object.entries(file.match_signals).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between text-slate-400">
                    <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-surface-100 rounded-full h-1.5 overflow-hidden border border-border-subtle">
                        <div
                          className="bg-cyan-400 h-full rounded-full"
                          style={{ width: `${Math.min(100, Math.round(Number(val) * 100))}%` }}
                        />
                      </div>
                      <span className="text-slate-300 text-[10px] w-7 text-right">
                        {Math.round(Number(val) * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Code Viewer */}
          <div className="rounded-lg border border-border-subtle overflow-hidden bg-[#060910]">
            <div className="px-3 py-2 bg-surface-300/70 border-b border-border-subtle flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" /> {file.path}
              </span>
              <span>Source Preview</span>
            </div>
            
            <div className="p-3 overflow-x-auto font-mono text-xs text-slate-300 leading-relaxed max-h-96">
              <table className="border-collapse w-full">
                <tbody>
                  {lines.map((line, i) => (
                    <tr key={i} className="hover:bg-cyan-950/20">
                      <td className="pr-4 text-right select-none text-slate-600 w-10 text-[11px]">
                        {i + 1}
                      </td>
                      <td className="whitespace-pre font-mono">
                        <span className={
                          line.startsWith('def ') || line.startsWith('async def ') || line.startsWith('class ')
                            ? 'text-cyan-300 font-semibold'
                            : line.startsWith('import ') || line.startsWith('from ')
                            ? 'text-purple-400'
                            : line.trim().startsWith('#')
                            ? 'text-slate-500 italic'
                            : line.includes('raise ') || line.includes('HTTPException')
                            ? 'text-rose-300'
                            : 'text-slate-200'
                        }>
                          {line}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-border-subtle bg-surface-100/50 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span className="text-[11px] font-mono">
            Estimated tokens: <strong className="text-cyan-400">~{file.estimated_tokens}</strong> (Prototype estimate)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-surface-50 hover:bg-surface-100 text-slate-200 rounded-lg border border-border-subtle text-xs font-medium"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
