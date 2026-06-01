import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderTree, AlertTriangle, CheckCircle2, FileCode, GitBranch, Bug } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

function StatRow({
  label,
  found,
  created,
  warn,
}: {
  label: string;
  found: number;
  created: number;
  warn: boolean;
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 ${
        warn ? 'border-amber-500/50 bg-amber-500/10' : 'border-slate-600/40 bg-slate-900/50'
      }`}
    >
      <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">{label}</div>
      <div className="flex justify-between text-sm font-mono">
        <span className="text-slate-400">Found: <strong className="text-white">{found}</strong></span>
        <span className="text-slate-400">Created: <strong className="text-neon-blue">{created}</strong></span>
      </div>
      {warn && found !== created && (
        <p className="text-xs text-amber-400 mt-2">
          WARNING: {Math.abs(found - created)} {label.toLowerCase()} not represented in the city.
        </p>
      )}
    </div>
  );
}

export default function RepositoryVerificationPanel() {
  const {
    repositoryVerificationOpen,
    toggleRepositoryVerification,
    analysis,
    selectDistrict,
    openRepositoryFile,
    cityView,
  } = useAppStore();

  if (!analysis) return null;

  const report = analysis.mappingReport;
  if (!report) return null;

  const folderWarn = report.foldersFound !== report.districtsCreated;
  const fileWarn = report.filesFound !== report.buildingsCreated;
  const depWarn = report.dependenciesFound !== report.roadsCreated;
  const issueWarn = report.issuesFound > 0 && report.monstersSpawned < analysis.monsters.length;

  return (
    <>
      <motion.button
        onClick={toggleRepositoryVerification}
        className="absolute top-[28rem] right-4 z-20 panel-slide px-4 py-2 flex items-center gap-2 hover:border-neon-blue/50 transition-colors pointer-events-auto"
        whileHover={{ scale: 1.05 }}
      >
        <FolderTree className="w-4 h-4 text-neon-blue" />
        <span className="font-display text-xs tracking-wider">Repo Mapping</span>
        {!report.isComplete && (
          <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 rounded-full">!</span>
        )}
      </motion.button>

      <AnimatePresence>
        {repositoryVerificationOpen && (
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            className="absolute top-52 right-4 z-30 panel-slide p-5 w-[400px] max-h-[70vh] overflow-y-auto pointer-events-auto border-neon-blue/20"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-sm tracking-wider text-neon-blue">Repository Verification</h3>
                <p className="text-[10px] text-slate-500 font-mono truncate max-w-[280px]">{analysis.name}</p>
              </div>
              <button type="button" onClick={toggleRepositoryVerification} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`flex items-center gap-2 text-xs mb-4 px-3 py-2 rounded-lg border ${
                report.isComplete
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
              }`}
            >
              {report.isComplete ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {report.isComplete ? 'City is a complete mapping of the repository.' : 'Mapping gaps detected — see warnings below.'}
            </div>

            <div className="space-y-2 mb-4">
              <StatRow label="Folders → Districts" found={report.foldersFound} created={report.districtsCreated} warn={folderWarn} />
              <StatRow label="Files → Buildings" found={report.filesFound} created={report.buildingsCreated} warn={fileWarn} />
              <StatRow label="Dependencies → Roads" found={report.dependenciesFound} created={report.roadsCreated} warn={depWarn} />
              <StatRow label="Issues → Monsters" found={report.issuesFound} created={report.monstersSpawned} warn={issueWarn} />
            </div>

            {report.warnings.length > 0 && (
              <div className="mb-4">
                <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">Warnings</h4>
                <ul className="space-y-1.5">
                  {report.warnings.map((w) => (
                    <li key={w.code} className="text-xs text-amber-300/90 flex gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {w.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-4">
              <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <FolderTree className="w-3 h-3" /> District validation
              </h4>
              <ul className="space-y-1 max-h-36 overflow-y-auto text-xs font-mono">
                {report.districtValidation.map((d) => (
                  <li key={d.districtId}>
                    <button
                      type="button"
                      onClick={() => selectDistrict(d.districtId)}
                      className={`w-full text-left px-2 py-1.5 rounded hover:bg-slate-800/80 ${
                        cityView.selectedDistrictId === d.districtId ? 'bg-neon-blue/15 border border-neon-blue/40' : ''
                      }`}
                    >
                      <span className="text-slate-200">{d.districtName}</span>
                      <span className="text-slate-500 block truncate">{d.folderPath}</span>
                      <span className="text-neon-blue/80">{d.fileCount} files</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                <FileCode className="w-3 h-3" /> Building validation
              </h4>
              <ul className="space-y-1 max-h-40 overflow-y-auto text-[11px] font-mono">
                {report.buildingValidation.slice(0, 80).map((b) => (
                  <li key={b.fileId}>
                    <button
                      type="button"
                      onClick={() => openRepositoryFile(b.fileId)}
                      className={`w-full text-left px-2 py-1 rounded hover:bg-slate-800/80 ${
                        cityView.selectedFileId === b.fileId ? 'bg-neon-purple/15 border border-neon-purple/40' : ''
                      }`}
                    >
                      <span className="text-slate-200">{b.fileName}</span>
                      <span className="text-slate-500 block truncate">{b.filePath}</span>
                      <span className="text-slate-400">
                        LOC {b.linesOfCode} · Cx {b.complexity} · Dep {b.dependencyCount}
                      </span>
                    </button>
                  </li>
                ))}
                {report.buildingValidation.length > 80 && (
                  <li className="text-slate-500 px-2 py-1">+{report.buildingValidation.length - 80} more files</li>
                )}
              </ul>
            </div>

            {report.missingBuildingFileIds.length > 0 && (
              <div className="mt-3 text-xs text-amber-400 flex items-start gap-2">
                <GitBranch className="w-3.5 h-3.5 shrink-0" />
                {report.missingBuildingFileIds.length} file(s) missing building placement.
              </div>
            )}
            {report.unmappedMonsterIds.length > 0 && (
              <div className="mt-2 text-xs text-amber-400 flex items-start gap-2">
                <Bug className="w-3.5 h-3.5 shrink-0" />
                {report.unmappedMonsterIds.length} issue(s) without a placed monster.
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
