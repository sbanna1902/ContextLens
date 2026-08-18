import React, { useState } from 'react';
import { Folder, FolderOpen, FileCode, X, Search, FileText, Code2, Database, Shield, ShoppingCart, Wrench, TestTube2 } from 'lucide-react';
import { RepositorySummary, FileMeta } from '../types';

interface RepoOverviewProps {
  summary: RepositorySummary | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (file: FileMeta) => void;
}

export const RepoOverview: React.FC<RepoOverviewProps> = ({ summary, isOpen, onClose, onSelectFile }) => {
  const [search, setSearch] = useState('');
  const [collapsedDirs, setCollapsedDirs] = useState<Record<string, boolean>>({});

  if (!isOpen || !summary) return null;

  const toggleDir = (dir: string) => {
    setCollapsedDirs(prev => ({ ...prev, [dir]: !prev[dir] }));
  };

  const getDirIcon = (dirName: string) => {
    const lower = dirName.toLowerCase();
    if (lower.includes('checkout')) return <ShoppingCart className="w-3.5 h-3.5 text-cyan-400" />;
    if (lower.includes('payment')) return <CreditCardIcon className="w-3.5 h-3.5 text-emerald-400" />;
    if (lower.includes('auth')) return <Shield className="w-3.5 h-3.5 text-amber-400" />;
    if (lower.includes('db')) return <Database className="w-3.5 h-3.5 text-purple-400" />;
    if (lower.includes('utils')) return <Wrench className="w-3.5 h-3.5 text-slate-400" />;
    if (lower.includes('tests')) return <TestTube2 className="w-3.5 h-3.5 text-rose-400" />;
    return <Folder className="w-3.5 h-3.5 text-blue-400" />;
  };

  // Group files by directory
  const filesByDir: Record<string, FileMeta[]> = {};
  summary.files.forEach(f => {
    const dir = f.directory || 'root';
    if (!filesByDir[dir]) filesByDir[dir] = [];
    filesByDir[dir].push(f);
  });

  const filteredDirs = Object.keys(filesByDir).filter(dir => {
    if (!search) return true;
    const matchDir = dir.toLowerCase().includes(search.toLowerCase());
    const matchFiles = filesByDir[dir].some(f => 
      f.filename.toLowerCase().includes(search.toLowerCase()) || 
      f.path.toLowerCase().includes(search.toLowerCase())
    );
    return matchDir || matchFiles;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-surface-200 border border-border-muted rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden glow-border">
        {/* Modal Header */}
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-100/50">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <FolderGit2Icon className="w-4 h-4 text-cyan-400" />
              Repository Explorer: <span className="font-mono text-cyan-300 font-normal">demo-commerce</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Controlled mock microservice · {summary.total_files} files · {summary.total_directories} directories · ~{summary.total_tokens.toLocaleString()} estimated tokens
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Input */}
        <div className="p-3 border-b border-border-subtle bg-surface-300">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search repository files, directories, symbols..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-surface-200 border border-border-subtle rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
          {filteredDirs.map(dir => {
            const isCollapsed = collapsedDirs[dir];
            const files = filesByDir[dir].filter(f => 
              !search || 
              f.filename.toLowerCase().includes(search.toLowerCase()) || 
              f.path.toLowerCase().includes(search.toLowerCase())
            );

            if (files.length === 0) return null;

            return (
              <div key={dir} className="border border-border-subtle/80 rounded-lg overflow-hidden bg-surface-300/40">
                {/* Dir Header */}
                <button
                  onClick={() => toggleDir(dir)}
                  className="w-full px-3 py-2 bg-surface-100/70 hover:bg-surface-50/70 flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2 text-slate-300 font-semibold">
                    {getDirIcon(dir)}
                    <span>{dir}</span>
                    <span className="text-[10px] text-slate-500 font-normal">({files.length} files)</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{isCollapsed ? '+' : '−'}</span>
                </button>

                {/* Dir Files */}
                {!isCollapsed && (
                  <div className="divide-y divide-border-subtle/40">
                    {files.map(file => (
                      <div
                        key={file.path}
                        onClick={() => {
                          onSelectFile(file);
                          onClose();
                        }}
                        className="px-3 py-2 hover:bg-surface-100/40 cursor-pointer flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 flex-shrink-0 transition-colors" />
                          <span className="text-slate-300 group-hover:text-cyan-300 truncate">
                            {file.filename}
                          </span>
                          {file.symbols.length > 0 && (
                            <span className="text-[10px] text-slate-500 truncate hidden sm:inline">
                              [{file.symbols.slice(0, 2).join(', ')}]
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 flex-shrink-0">
                          <span>{file.lines_of_code} loc</span>
                          <span className="text-cyan-400/80">{file.estimated_tokens} tokens</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-border-subtle bg-surface-100/40 text-[11px] text-slate-400 flex justify-between items-center">
          <span>Click any file to inspect symbols and source code.</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-surface-50 hover:bg-surface-100 text-slate-300 rounded border border-border-subtle text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

function CreditCardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>
    </svg>
  );
}

function FolderGit2Icon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>
      <circle cx="12" cy="13" r="2"/><path d="M12 15v3"/>
    </svg>
  );
}
