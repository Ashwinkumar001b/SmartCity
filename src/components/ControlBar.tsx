import {
  Sun, Moon, GitBranch, Plane, Home, RotateCcw, Map,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store/useAppStore';

export default function ControlBar() {
  const {
    toggleDayNight, toggleDependencies, toggleFlyMode, toggleRepositoryMapping,
    cityView, reset,
  } = useAppStore();

  const controls = [
    {
      icon: cityView.dayNightMode === 'night' ? Sun : Moon,
      label: cityView.dayNightMode === 'night' ? 'Day' : 'Night',
      action: toggleDayNight,
      active: cityView.dayNightMode === 'night',
    },
    {
      icon: GitBranch,
      label: 'Dependencies',
      action: toggleDependencies,
      active: cityView.showDependencies,
    },
    {
      icon: Plane,
      label: 'Fly Mode',
      action: toggleFlyMode,
      active: cityView.flyMode,
    },
    {
      icon: Map,
      label: 'Repo Mapping',
      action: toggleRepositoryMapping,
      active: cityView.showRepositoryMapping,
    },
    {
      icon: Home,
      label: 'Exit',
      action: reset,
      active: false,
    },
  ];

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute bottom-4 left-4 z-20 flex gap-2 pointer-events-auto"
    >
      {controls.map((ctrl) => (
        <motion.button
          key={ctrl.label}
          onClick={ctrl.action}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className={`panel-slide px-3 py-2 flex items-center gap-2 text-xs font-display tracking-wider transition-all ${
            ctrl.active ? 'border-neon-blue/50 shadow-neon text-neon-blue' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ctrl.icon className="w-4 h-4" />
          {ctrl.label}
        </motion.button>
      ))}

      <div className="panel-slide px-3 py-2 flex items-center gap-2 text-xs text-slate-500 font-mono">
        <RotateCcw className="w-3 h-3" />
        Drag to rotate • Scroll to zoom • Right-click to pan
      </div>
    </motion.div>
  );
}
