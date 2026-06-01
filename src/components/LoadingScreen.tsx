import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';
import { LOADING_STEPS } from '../utils/constants';

export default function LoadingScreen() {
  const { loadingStep, loadingProgress } = useAppStore();
  const currentIndex = LOADING_STEPS.findIndex((s) => s.key === loadingStep);

  return (
    <div className="fixed inset-0 bg-void flex flex-col items-center justify-center z-50 grid-bg">
      <div className="absolute inset-0 scanline" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-lg px-8"
      >
        <motion.h2
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-display text-3xl text-center neon-text mb-2"
        >
          Building Your Code City
        </motion.h2>
        <p className="text-center text-slate-400 font-body mb-10">Transforming source code into a living world...</p>

        {/* Progress bar */}
        <div className="relative h-2 bg-slate-850 rounded-full overflow-hidden mb-8 border border-white/10">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #00d4ff, #a855f7, #00ff88)',
              width: `${loadingProgress}%`,
            }}
            transition={{ duration: 0.5 }}
          />
          <motion.div
            className="absolute inset-y-0 w-20 bg-white/20 blur-sm"
            animate={{ x: ['-80px', '500px'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        <div className="space-y-3">
          {LOADING_STEPS.map((step, i) => {
            const isActive = i === currentIndex;
            const isDone = i < currentIndex;

            return (
              <motion.div
                key={step.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`flex items-center gap-4 p-3 rounded-lg transition-all duration-300 ${
                  isActive ? 'glass-neon border-neon-blue/30' : isDone ? 'opacity-60' : 'opacity-30'
                }`}
              >
                <span className="text-2xl">{step.icon}</span>
                <div className="flex-1">
                  <p className={`font-display text-sm tracking-wider ${isActive ? 'neon-text' : 'text-slate-300'}`}>
                    {step.label}
                  </p>
                </div>
                {isDone && <span className="text-neon-green text-sm">✓</span>}
                {isActive && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-neon-blue border-t-transparent rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-slate-500 font-mono text-sm mt-8">{loadingProgress}%</p>
      </motion.div>
    </div>
  );
}
