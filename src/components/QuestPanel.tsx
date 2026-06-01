import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Star, Target } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function QuestPanel() {
  const { questsPanelOpen, toggleQuestsPanel, analysis, playerXp, playerLevel } = useAppStore();

  if (!analysis) return null;

  return (
    <>
      <motion.button
        onClick={toggleQuestsPanel}
        className="absolute top-24 left-4 z-20 panel-slide px-4 py-2 flex items-center gap-2 hover:border-neon-green/50 transition-colors pointer-events-auto"
        whileHover={{ scale: 1.05 }}
      >
        <Trophy className="w-4 h-4 text-neon-yellow" />
        <span className="font-display text-xs tracking-wider">Quests</span>
        <span className="text-[10px] bg-neon-purple/20 text-neon-purple px-1.5 rounded-full">
          {analysis.quests.filter((q) => q.status === 'active').length}
        </span>
      </motion.button>

      <AnimatePresence>
        {questsPanelOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="absolute top-36 left-4 z-30 panel-slide p-5 w-80 max-h-[60vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-sm tracking-wider neon-text-green flex items-center gap-2">
                <Target className="w-4 h-4" /> Quest System
              </h3>
              <button onClick={toggleQuestsPanel}><X className="w-4 h-4 text-slate-400" /></button>
            </div>

            {/* Player stats */}
            <div className="glass rounded-lg p-3 mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Level {playerLevel}</p>
                <p className="font-display text-neon-yellow">{playerXp} XP</p>
              </div>
              <div className="w-24 h-2 bg-slate-750 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-neon-blue to-neon-purple rounded-full"
                  style={{ width: `${(playerXp % 1000) / 10}%` }}
                />
              </div>
            </div>

            {/* Quests */}
            <div className="space-y-3 mb-4">
              {analysis.quests.map((quest) => {
                const progress = Math.min(100, (quest.progress / quest.target) * 100);
                const isComplete = quest.status === 'completed';

                return (
                  <motion.div
                    key={quest.id}
                    whileHover={{ x: 4 }}
                    className={`glass rounded-lg p-3 border-l-2 ${isComplete ? 'border-neon-green opacity-70' : 'border-neon-blue'}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-lg">{quest.badge}</span>
                      <span className="text-[10px] text-neon-yellow font-mono">+{quest.xpReward} XP</span>
                    </div>
                    <p className="text-sm font-semibold">{quest.title}</p>
                    <p className="text-[10px] text-slate-400 mb-2">{quest.description}</p>
                    <div className="w-full h-1.5 bg-slate-750 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${isComplete ? 'bg-neon-green' : 'bg-neon-blue'}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${isComplete ? 100 : progress}%` }}
                        transition={{ duration: 1 }}
                      />
                    </div>
                    {isComplete && <p className="text-[10px] text-neon-green mt-1">✓ Completed!</p>}
                  </motion.div>
                );
              })}
            </div>

            {/* Achievements */}
            <h4 className="font-display text-xs tracking-wider text-neon-purple mb-2 flex items-center gap-1">
              <Star className="w-3 h-3" /> Achievements
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {analysis.achievements.map((a) => (
                <div
                  key={a.id}
                  className={`text-center p-2 rounded-lg ${a.unlocked ? 'glass border border-neon-yellow/30' : 'opacity-30 grayscale'}`}
                  title={a.description}
                >
                  <span className="text-2xl">{a.icon}</span>
                  <p className="text-[8px] mt-1 truncate">{a.name}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
