import { motion, AnimatePresence } from 'framer-motion';
import { X, Brain, AlertTriangle, CheckCircle, Lightbulb, Wrench, Shield } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { getRiskColor } from '../utils/constants';
import type { SmartInsight } from '../types';

const CATEGORY_CONFIG = {
  strength: { icon: CheckCircle, color: '#00ff88', label: 'Strengths' },
  weakness: { icon: AlertTriangle, color: '#ff4444', label: 'Weaknesses' },
  recommendation: { icon: Lightbulb, color: '#00d4ff', label: 'Recommendations' },
  risk: { icon: Shield, color: '#ff8800', label: 'Risk Assessment' },
  debt: { icon: AlertTriangle, color: '#ffd700', label: 'Technical Debt' },
  refactor: { icon: Wrench, color: '#a855f7', label: 'Refactoring' },
};

export default function InsightsPanel() {
  const { insightsPanelOpen, toggleInsightsPanel, analysis } = useAppStore();

  if (!analysis) return null;

  const grouped = analysis.insights.reduce((acc, insight) => {
    if (!acc[insight.category]) acc[insight.category] = [];
    acc[insight.category].push(insight);
    return acc;
  }, {} as Record<string, SmartInsight[]>);

  return (
    <>
      <motion.button
        onClick={toggleInsightsPanel}
        className="absolute top-40 left-4 z-20 panel-slide px-4 py-2 flex items-center gap-2 hover:border-neon-purple/50 transition-colors pointer-events-auto"
        whileHover={{ scale: 1.05 }}
      >
        <Brain className="w-4 h-4 text-neon-purple" />
        <span className="font-display text-xs tracking-wider">AI Insights</span>
        <span className="text-[10px] bg-neon-blue/20 text-neon-blue px-1.5 rounded-full">
          {analysis.insights.length}
        </span>
      </motion.button>

      <AnimatePresence>
        {insightsPanelOpen && (
          <motion.div
            initial={{ x: -350, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -350, opacity: 0 }}
            className="absolute top-52 left-4 z-30 panel-slide p-5 w-[420px] max-h-[65vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-sm tracking-wider neon-text-purple flex items-center gap-2">
                  <Brain className="w-4 h-4" /> Smart Insights
                </h3>
                <p className="text-[10px] text-slate-400">Rule-Based Intelligence Engine — Zero API Cost</p>
              </div>
              <button onClick={toggleInsightsPanel}><X className="w-4 h-4 text-slate-400" /></button>
            </div>

            {Object.entries(grouped).map(([category, insights]) => {
              const config = CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG];
              if (!config) return null;
              const Icon = config.icon;

              return (
                <div key={category} className="mb-4">
                  <h4 className="font-display text-xs tracking-wider mb-2 flex items-center gap-2" style={{ color: config.color }}>
                    <Icon className="w-3 h-3" /> {config.label}
                  </h4>
                  <div className="space-y-2">
                    {insights.map((insight, i) => (
                      <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="glass rounded-lg p-3 border-l-2"
                        style={{ borderColor: getRiskColor(insight.priority) }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold">{insight.title}</p>
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded font-display tracking-wider uppercase"
                            style={{ background: `${getRiskColor(insight.priority)}20`, color: getRiskColor(insight.priority) }}
                          >
                            {insight.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{insight.description}</p>
                        {insight.affectedFiles && insight.affectedFiles.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {insight.affectedFiles.slice(0, 3).map((f) => (
                              <span key={f} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-750 text-slate-400 font-mono truncate max-w-[120px]">
                                {f.split('/').pop()}
                              </span>
                            ))}
                            {insight.affectedFiles.length > 3 && (
                              <span className="text-[9px] text-slate-500">+{insight.affectedFiles.length - 3} more</span>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
