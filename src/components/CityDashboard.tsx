import { motion } from 'framer-motion';
import {
  FileCode, GitBranch, AlertTriangle, Shield, TrendingUp, TrendingDown,
  Activity, Bug, Layers,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { formatNumber, getRiskColor } from '../utils/constants';

export default function CityDashboard() {
  const analysis = useAppStore((s) => s.analysis);
  if (!analysis) return null;

  const { metrics } = analysis;

  const cards = [
    { label: 'Code Artifacts', value: metrics.totalFiles, icon: FileCode, trend: metrics.trends.files, color: '#67e8f9' },
    { label: 'Realm Volume', value: formatNumber(metrics.totalLoc), icon: Layers, trend: metrics.trends.loc, color: '#c084fc' },
    { label: 'Arcane Load', value: metrics.avgComplexity.toFixed(1), icon: Activity, trend: metrics.trends.complexity, color: '#fbbf24' },
    { label: 'Dragon Swarms', value: metrics.bugCount, icon: Bug, trend: metrics.trends.bugs, color: '#f87171' },
    { label: 'Kingdom Debt', value: `${metrics.technicalDebt}/100`, icon: AlertTriangle, trend: metrics.trends.debt, color: '#fb923c' },
    { label: 'Realm Vitality', value: `${metrics.codeHealthScore}/100`, icon: Shield, trend: metrics.trends.health, color: '#4ade80' },
  ];

  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute top-0 left-0 right-0 z-20 p-4 pointer-events-none"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto">
          <h1 className="legendary-title text-2xl neon-text">{analysis.name}</h1>
          <p className="text-sm text-purple-200/70 font-mono">
            {analysis.districts.length} districts • {analysis.files.length} buildings • {analysis.dependencies.length} data links
          </p>
        </div>

        <div className="flex gap-2 flex-wrap justify-end max-w-3xl pointer-events-auto">
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="metric-card min-w-[120px]"
            >
              <div className="flex items-center justify-between mb-1">
                <card.icon className="w-4 h-4" style={{ color: card.color }} />
                {card.trend !== 0 && (
                  <span className={`flex items-center text-xs ${card.trend > 0 ? 'text-neon-green' : 'text-red-400'}`}>
                    {card.trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(card.trend)}%
                  </span>
                )}
              </div>
              <p className="font-arcane text-xl font-bold" style={{ color: card.color, textShadow: `0 0 12px ${card.color}88` }}>{card.value}</p>
              <p className="text-xs text-purple-200/60 uppercase tracking-widest font-semibold">{card.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function DependencyGraph() {
  const analysis = useAppStore((s) => s.analysis);
  const showDeps = useAppStore((s) => s.cityView.showDependencies);
  if (!analysis || !showDeps) return null;

  const chain = analysis.dependencies.slice(0, 8);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="absolute bottom-32 left-4 z-20 panel-slide p-4 max-w-sm pointer-events-auto"
    >
      <h3 className="font-display text-xs tracking-wider neon-text mb-3 flex items-center gap-2">
        <GitBranch className="w-4 h-4" /> Dependency Graph
      </h3>
      <div className="space-y-2 font-mono text-xs">
        {chain.map((dep, i) => {
          const from = analysis.files.find((f) => f.id === dep.from);
          const to = analysis.files.find((f) => f.id === dep.to);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-2 text-slate-300"
            >
              <span className="text-neon-blue truncate max-w-[80px]">{from?.name}</span>
              <span className="text-neon-purple">→</span>
              <span className="text-neon-green truncate max-w-[80px]">{to?.name}</span>
            </motion.div>
          );
        })}
      </div>
      {analysis.metrics.circularDependencies > 0 && (
        <p className="text-red-400 text-xs mt-3 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          {analysis.metrics.circularDependencies} circular chain(s) detected
        </p>
      )}
    </motion.div>
  );
}

export function ContributorPanel() {
  const analysis = useAppStore((s) => s.analysis);
  if (!analysis) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute top-24 right-4 z-20 panel-slide p-4 w-56 pointer-events-auto"
    >
      <h3 className="font-display text-xs tracking-wider neon-text-green mb-3">👥 Developer District</h3>
      <div className="space-y-2">
        {analysis.contributors.slice(0, 5).map((c, i) => (
          <div key={c.name} className="flex items-center gap-2">
            <img src={c.avatar} alt={c.name} className="w-8 h-8 rounded-full border border-neon-blue/30" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{c.name}</p>
              <p className="text-[10px] text-slate-400">{c.commits} commits • {c.filesModified} files</p>
            </div>
            <div className="w-8 h-1 rounded-full bg-slate-750 overflow-hidden">
              <div
                className="h-full bg-neon-green rounded-full"
                style={{ width: `${100 - i * 15}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
