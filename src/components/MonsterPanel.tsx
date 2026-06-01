import { motion, AnimatePresence } from 'framer-motion';
import { X, Skull, Wrench } from 'lucide-react';
import { useSelectedMonster } from '../hooks/useCityLayout';
import { useAppStore } from '../store/useAppStore';
import { getDragonDisplay, getRiskColor } from '../utils/constants';

export default function MonsterPanel() {
  const monster = useSelectedMonster();
  const selectMonster = useAppStore((s) => s.selectMonster);

  if (!monster) return null;
  const info = getDragonDisplay(monster);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 panel-slide p-5 w-[420px] border border-red-500/30 pointer-events-auto"
        style={{ boxShadow: `0 0 30px ${info.color}40` }}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{info.emoji}</span>
            <div>
              <h3 className="font-display text-lg tracking-wider" style={{ color: info.color }}>
                {monster.name}
              </h3>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-display tracking-wider"
                style={{ background: `${getRiskColor(monster.severity)}20`, color: getRiskColor(monster.severity) }}
              >
                {monster.severity.toUpperCase()}
              </span>
            </div>
          </div>
          <button onClick={() => selectMonster(null)} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <Skull className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Issue</p>
              <p className="text-sm">{monster.description}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Wrench className="w-4 h-4 text-neon-green mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider">Suggested Fix</p>
              <p className="text-sm text-neon-green">{monster.suggestedFix}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
