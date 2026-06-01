import { useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Folder, FolderOpen } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { buildRepoTree, type RepoTreeNode } from '../utils/repoTree';
import { fileIconColor, fileIconLabel } from '../utils/fileIcons';

function TreeNode({
  node,
  depth,
  selectedFileId,
  expandedPaths,
  onSelectFile,
  onToggleFolder,
  scrollRef,
}: {
  node: RepoTreeNode;
  depth: number;
  selectedFileId: string | null;
  expandedPaths: Set<string>;
  onSelectFile: (fileId: string) => void;
  onToggleFolder: (path: string) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}) {
  const isFile = !!node.file;
  const isOpen = expandedPaths.has(node.path) || depth === 0;
  const rowRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isFile && node.file && selectedFileId === node.file.id && rowRef.current && scrollRef.current) {
      rowRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedFileId, isFile, node.file, scrollRef]);

  if (isFile && node.file) {
    const selected = selectedFileId === node.file.id;
    return (
      <button
        ref={rowRef}
        type="button"
        onClick={() => onSelectFile(node.file!.id)}
        className={`w-full flex items-center gap-2 py-1 pr-2 text-left text-xs font-mono rounded hover:bg-slate-800/90 ${
          selected ? 'bg-neon-blue/25 text-neon-blue border-l-2 border-neon-blue' : 'text-slate-300'
        }`}
        style={{ paddingLeft: 12 + depth * 14 }}
      >
        <span
          className="w-4 shrink-0 text-center text-[10px] font-bold"
          style={{ color: fileIconColor(node.file) }}
          title={node.file.extension}
        >
          {fileIconLabel(node.file)}
        </span>
        <span className="truncate">{node.name}</span>
      </button>
    );
  }

  if (node.children.length === 0) return null;

  return (
    <div>
      <button
        type="button"
        className="w-full flex items-center gap-1.5 py-0.5 text-xs text-slate-400 hover:bg-slate-800/50 rounded text-left"
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => onToggleFolder(node.path)}
      >
        {isOpen ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
        <Folder className="w-3.5 h-3.5 shrink-0 text-amber-500/90" />
        <span className="truncate font-medium text-slate-300">{node.name || 'repository'}</span>
      </button>
      {isOpen &&
        node.children.map((child) => (
          <TreeNode
            key={child.path + (child.file?.id ?? '')}
            node={child}
            depth={depth + 1}
            selectedFileId={selectedFileId}
            expandedPaths={expandedPaths}
            onSelectFile={onSelectFile}
            onToggleFolder={onToggleFolder}
            scrollRef={scrollRef}
          />
        ))}
    </div>
  );
}

function MappingStats() {
  const analysis = useAppStore((s) => s.analysis);
  const report = analysis?.mappingReport;
  if (!report) return null;

  const rows = [
    { label: 'Folders → Districts', found: report.foldersFound, created: report.districtsCreated },
    { label: 'Files → Buildings', found: report.filesFound, created: report.buildingsCreated },
    { label: 'Deps → Roads', found: report.dependenciesFound, created: report.roadsCreated },
    { label: 'Issues → Monsters', found: report.issuesFound, created: report.monstersSpawned },
  ];

  return (
    <div className="border-t border-slate-700/50 pt-2 mt-2 shrink-0">
      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">Repository verification</p>
      {rows.map((r) => {
        const warn = r.found !== r.created;
        return (
          <div key={r.label} className={`text-[10px] font-mono mb-1 ${warn ? 'text-amber-400' : 'text-slate-500'}`}>
            {r.label}: {r.found} / {r.created}
            {warn && ' ⚠'}
          </div>
        );
      })}
      {!report.isComplete && (
        <p className="text-[10px] text-amber-400/90 mt-1">Some items are not represented in the city.</p>
      )}
    </div>
  );
}

export default function RepositoryExplorer() {
  const analysis = useAppStore((s) => s.analysis);
  const githubUrl = useAppStore((s) => s.githubUrl);
  const explorerOpen = useAppStore((s) => s.repositoryExplorerOpen);
  const toggleRepositoryExplorer = useAppStore((s) => s.toggleRepositoryExplorer);
  const selectedFileId = useAppStore((s) => s.cityView.selectedFileId);
  const explorerExpandedPaths = useAppStore((s) => s.explorerExpandedPaths);
  const openRepositoryFile = useAppStore((s) => s.openRepositoryFile);
  const toggleExplorerFolder = useAppStore((s) => s.toggleExplorerFolder);
  const scrollRef = useRef<HTMLDivElement>(null);

  const tree = useMemo(() => (analysis ? buildRepoTree(analysis.files) : null), [analysis]);
  const expandedSet = useMemo(() => new Set(explorerExpandedPaths), [explorerExpandedPaths]);

  const onSelectFile = useCallback(
    (fileId: string) => openRepositoryFile(fileId),
    [openRepositoryFile]
  );

  if (!analysis || !tree) return null;

  return (
    <div className="absolute top-4 right-4 z-30 pointer-events-auto flex flex-col items-end gap-0">
      <motion.button
        type="button"
        onClick={toggleRepositoryExplorer}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="panel-slide px-3 py-2 flex items-center gap-2 text-xs font-display tracking-wider text-slate-200 hover:text-neon-blue border-neon-blue/30"
        aria-expanded={explorerOpen}
      >
        <FolderOpen className="w-4 h-4 text-neon-blue" />
        <span>Repository Explorer</span>
        <span className="text-[10px] text-slate-500 font-mono">{explorerOpen ? '▼' : '▶'}</span>
      </motion.button>

      <AnimatePresence>
        {explorerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="panel-slide mt-2 w-[300px] max-h-[min(70vh,520px)] flex flex-col overflow-hidden border border-slate-600/50 bg-slate-950/98"
          >
            <div className="px-3 py-2 border-b border-slate-700/50 shrink-0">
              <p className="text-[10px] text-slate-500 font-mono truncate" title={githubUrl || analysis.name}>
                {githubUrl || analysis.name}
              </p>
              <p className="text-[10px] text-slate-600">
                {analysis.files.length} files · {analysis.districts.length} districts · live from repo
              </p>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto py-2 px-1 min-h-0">
              {tree.children.map((child) => (
                <TreeNode
                  key={child.path + child.name}
                  node={child}
                  depth={0}
                  selectedFileId={selectedFileId}
                  expandedPaths={expandedSet}
                  onSelectFile={onSelectFile}
                  onToggleFolder={toggleExplorerFolder}
                  scrollRef={scrollRef}
                />
              ))}
            </div>
            <div className="px-3 pb-3">
              <MappingStats />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
