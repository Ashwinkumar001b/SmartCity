export default function CityLegend() {
  const items = [
    { color: '#4ADE80', label: 'Healthy' },
    { color: '#FBBF24', label: 'Needs Attention' },
    { color: '#EF4444', label: 'High Risk' },
    { color: '#A855F7', label: 'AI Generated', icon: '🤖' },
    { color: '#3B82F6', label: 'Infrastructure', icon: '⚡' },
  ];

  return (
    <div className="absolute bottom-24 left-4 z-20 panel-slide px-4 py-3 pointer-events-none">
      <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-2 font-display">Legend</p>
      <div className="space-y-1.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ backgroundColor: item.color, boxShadow: `0 0 6px ${item.color}60` }}
            />
            <span className="text-xs text-slate-300">{item.icon ? `${item.icon} ` : ''}{item.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-2 pt-1 border-t border-white/5">
          <span className="text-sm">🐉</span>
          <span className="text-xs text-slate-300">Bug Dragon (swarm)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">🐲</span>
          <span className="text-xs text-slate-300">Critical Dragon</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">💤</span>
          <span className="text-xs text-slate-300">Debt Dragon (rooftop)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">🔥</span>
          <span className="text-xs text-slate-300">Cycle Dragon (roads)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">🤖</span>
          <span className="text-xs text-slate-300">AI Advisor</span>
        </div>
        <div className="pt-1.5 mt-1 border-t border-white/5 space-y-1">
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Metropolis</p>
          <p className="text-[10px] text-slate-400">Height · file size</p>
          <p className="text-[10px] text-slate-400">Width · dependencies</p>
          <p className="text-[10px] text-slate-400">Glow · recent activity</p>
          <p className="text-[10px] text-slate-400">Dark glass · code issues</p>
        </div>
      </div>
    </div>
  );
}
