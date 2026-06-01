import { motion, AnimatePresence } from 'framer-motion';
import { X, FileCode, AlertTriangle, Shield, Users, Calendar, GitBranch, Crosshair } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { useSelectedFile } from '../hooks/useCityLayout';
import { useAppStore } from '../store/useAppStore';
import { getHealthColor, getRiskColor, formatDate } from '../utils/constants';
import { getFileAiSummary } from '../utils/fileSummary';

export default function BuildingPanel() {
  const file = useSelectedFile();
  const selectFile = useAppStore((s) => s.selectFile);
  const focusOnBuilding = useAppStore((s) => s.focusOnBuilding);
  const analysis = useAppStore((s) => s.analysis);
  const explorerOpen = useAppStore((s) => s.repositoryExplorerOpen);
  const showMapping = useAppStore((s) => s.cityView.showRepositoryMapping);

  const trendData = [
    { month: 'Jan', complexity: file ? file.complexity - 10 : 0 },
    { month: 'Feb', complexity: file ? file.complexity - 7 : 0 },
    { month: 'Mar', complexity: file ? file.complexity - 4 : 0 },
    { month: 'Apr', complexity: file ? file.complexity - 2 : 0 },
    { month: 'May', complexity: file?.complexity ?? 0 },
  ];

  const healthData = file
    ? [
        { name: 'Health', value: file.healthScore },
        { name: 'Gap', value: 100 - file.healthScore },
      ]
    : [];

  return (
    <AnimatePresence>
      {file && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25 }}
          className={`absolute top-0 bottom-0 w-96 z-30 panel-slide border-l border-neon-blue/20 overflow-y-auto pointer-events-auto transition-[right] duration-300 ${
            explorerOpen ? 'right-80' : 'right-0'
          }`}
        >
          <div className="p-5">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <FileCode className="w-5 h-5 text-neon-blue" />
                  <h2 className="font-display text-lg tracking-wider neon-text">{file.name}</h2>
                </div>
                <p className="text-xs text-slate-400 font-mono truncate max-w-[280px]">{file.path}</p>
                {showMapping && (
                  <p className="text-[10px] text-neon-purple mt-1 font-mono">
                    Source file · district {file.districtId.replace('district_', '')}
                  </p>
                )}
              </div>
              <button onClick={() => selectFile(null)} className="p-1 hover:text-neon-blue transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Health badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-display tracking-wider mb-4"
              style={{ background: `${getHealthColor(file.healthStatus)}20`, color: getHealthColor(file.healthStatus), border: `1px solid ${getHealthColor(file.healthStatus)}50` }}
            >
              <Shield className="w-3 h-3" />
              {file.healthStatus.toUpperCase()} — {file.healthScore}/100
            </div>

            <button
              type="button"
              onClick={() => focusOnBuilding(file.id)}
              className="btn-neon w-full flex items-center justify-center gap-2 mb-4 text-sm"
            >
              <Crosshair className="w-4 h-4" />
              Focus Building
            </button>

            {analysis && (
              <div className="glass rounded-lg p-3 mb-4 border border-neon-purple/20">
                <p className="text-[10px] uppercase tracking-wider text-neon-purple mb-1">AI Summary</p>
                <p className="text-xs text-slate-300 leading-relaxed">{getFileAiSummary(file, analysis)}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'File Name', value: file.name },
                { label: 'File Path', value: file.path, mono: true },
                { label: 'Lines of Code', value: file.linesOfCode },
                { label: 'Complexity Score', value: file.complexity },
                { label: 'Dependency Count', value: file.dependencies.length },
                { label: 'Last Modified', value: formatDate(file.lastCommitDate) },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`glass rounded-lg p-3 ${'mono' in m && m.mono ? 'col-span-2' : ''}`}
                >
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">{m.label}</p>
                  <p
                    className={`font-display ${'mono' in m && m.mono ? 'text-xs font-mono break-all' : 'text-lg'}`}
                    style={{ color: '#00d4ff' }}
                  >
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="glass rounded-lg p-3">
                <p className="text-[10px] text-slate-400 uppercase mb-2">Health Score</p>
                <ResponsiveContainer width="100%" height={100}>
                  <PieChart>
                    <Pie data={healthData} cx="50%" cy="50%" innerRadius={25} outerRadius={40} dataKey="value" startAngle={90} endAngle={-270}>
                      <Cell fill={getHealthColor(file.healthStatus)} />
                      <Cell fill="#1e293b" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="glass rounded-lg p-3">
                <p className="text-[10px] text-slate-400 uppercase mb-2">Complexity Trend</p>
                <ResponsiveContainer width="100%" height={100}>
                  <LineChart data={trendData}>
                    <XAxis dataKey="month" tick={{ fontSize: 8, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #00d4ff33', fontSize: 10 }} />
                    <Line type="monotone" dataKey="complexity" stroke="#a855f7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Meta info */}
            <div className="space-y-2 mb-6 text-sm">
              <div className="flex items-center gap-2 text-slate-300">
                <Calendar className="w-4 h-4 text-neon-purple" />
                Last commit: {formatDate(file.lastCommitDate)}
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Users className="w-4 h-4 text-neon-green" />
                Top contributor: {file.topContributor}
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <GitBranch className="w-4 h-4 text-neon-blue" />
                Building type: {file.buildingType}
              </div>
            </div>

            {/* Code smells */}
            {file.codeSmells.length > 0 && (
              <div>
                <h3 className="font-display text-xs tracking-wider text-red-400 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Code Smells ({file.codeSmells.length})
                </h3>
                <div className="space-y-2">
                  {file.codeSmells.map((smell) => (
                    <div key={smell.id} className="glass rounded-lg p-3 border-l-2" style={{ borderColor: getRiskColor(smell.severity) }}>
                      <p className="text-xs font-semibold">{smell.name}</p>
                      <p className="text-[10px] text-slate-400">{smell.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dependencies list */}
            {file.dependencies.length > 0 && analysis && (
              <div className="mt-4">
                <h3 className="font-display text-xs tracking-wider neon-text mb-2">Dependencies</h3>
                <div className="flex flex-wrap gap-1">
                  {file.dependencies.slice(0, 10).map((dep) => (
                    <span key={dep} className="text-[10px] px-2 py-1 rounded bg-slate-750 text-neon-blue font-mono">
                      {dep.split('/').pop()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
