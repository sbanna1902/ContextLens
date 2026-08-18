import React, { useState } from 'react';
import { ChevronDown, ChevronRight, XCircle, FileCode, FilterX } from 'lucide-react';
import { ExcludedFile } from '../types';

interface ExcludedFilesProps {
  excludedFiles: ExcludedFile[];
}

export const ExcludedFiles: React.FC<ExcludedFilesProps> = ({ excludedFiles }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!excludedFiles || excludedFiles.length === 0) return null;

  return (
    <div className="bg-surface-200 border border-border-subtle rounded-xl overflow-hidden shadow-md transition-all">
      {/* Accordion Toggle Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-surface-100/60 hover:bg-surface-50/60 flex items-center justify-between transition-colors text-left"
      >
        <div className="flex items-center gap-2.5">
          <FilterX className="w-4 h-4 text-slate-400" />
          <div>
            <span className="text-xs font-semibold text-slate-300">
              Omitted Candidates ({excludedFiles.length} files)
            </span>
            <span className="text-[11px] text-slate-400 ml-2 hidden sm:inline">
              Excluded to bound reasoning context & prevent noise
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400">
            {isOpen ? 'Collapse' : 'Expand'}
          </span>
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="p-4 border-t border-border-subtle/80 bg-surface-300/40 divide-y divide-border-subtle/30 font-mono text-xs max-h-72 overflow-y-auto">
          {excludedFiles.map((file) => (
            <div key={file.path} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div className="flex items-start sm:items-center gap-2 min-w-0">
                <XCircle className="w-3.5 h-3.5 text-slate-500 flex-shrink-0 mt-0.5 sm:mt-0" />
                <span className="text-slate-400 truncate">{file.path}</span>
              </div>
              <div className="flex items-center gap-3 pl-5 sm:pl-0 flex-shrink-0 text-[11px]">
                <span className="text-slate-400 font-sans italic text-right max-w-sm truncate sm:max-w-md">
                  "{file.reason}"
                </span>
                <span className="text-slate-500 font-mono text-[10px] whitespace-nowrap">
                  {file.score}% score
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
