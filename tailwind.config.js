/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050816',
        slate: { 850: '#0f172a', 750: '#1e293b' },
        neon: {
          blue: '#00d4ff',
          purple: '#a855f7',
          green: '#00ff88',
          pink: '#ff0080',
          yellow: '#ffd700',
        },
        arcane: {
          gold: '#fbbf24',
          violet: '#7c3aed',
          ember: '#f97316',
          frost: '#67e8f9',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'Orbitron', 'serif'],
        arcane: ['Cinzel', 'serif'],
        body: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 212, 255, 0.4)',
        'neon-purple': '0 0 20px rgba(168, 85, 247, 0.4)',
        'neon-green': '0 0 20px rgba(0, 255, 136, 0.4)',
      },
      animation: {
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        glow: 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        pulseNeon: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          from: { boxShadow: '0 0 10px rgba(0,212,255,0.3)' },
          to: { boxShadow: '0 0 30px rgba(0,212,255,0.8)' },
        },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
};
