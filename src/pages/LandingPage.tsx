import { motion } from 'framer-motion';
import { Github, Upload, Play, Sparkles, Code2, Globe, Zap } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { HeroCityScene } from '../three/CityScene';

export default function LandingPage() {
  const { setGithubUrl, analyzeFromGitHub, analyzeFromZip, loadSampleRepo, githubUrl, error } = useAppStore();
  const [showGithubInput, setShowGithubInput] = useState(false);
  const [urlInput, setUrlInput] = useState(githubUrl);

  const handleGithubSubmit = () => {
    if (urlInput.trim()) {
      setGithubUrl(urlInput);
      analyzeFromGitHub(urlInput);
    }
  };

  const handleZipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) analyzeFromZip(file);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-void grid-bg">
      <div className="absolute inset-0 scanline" />

      {/* 3D Hero Background */}
      <div className="absolute inset-0 opacity-60">
        <HeroCityScene />
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-void/80 via-transparent to-void/90 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-void/60 via-transparent to-void/60 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
          >
            <Sparkles className="w-4 h-4 text-neon-purple" />
            <span className="text-sm font-body tracking-widest uppercase text-neon-purple/80">
              Hackathon Edition — Rule-Based AI Engine
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="font-display text-7xl md:text-9xl font-black tracking-wider mb-4"
          >
            <span className="text-gradient">CodeVerse</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl md:text-2xl text-slate-300 font-body font-light tracking-wide mb-12"
          >
            Explore Your Codebase as a Living 3D World
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-8"
          >
            <button
              className="btn-neon flex items-center gap-2"
              onClick={() => setShowGithubInput(true)}
            >
              <Github className="w-5 h-5" />
              Connect GitHub
            </button>

            <label className="btn-neon-purple flex items-center gap-2 cursor-pointer">
              <Upload className="w-5 h-5" />
              Upload ZIP
              <input type="file" accept=".zip" className="hidden" onChange={handleZipUpload} />
            </label>

            <button
              className="glass px-5 py-3 rounded-lg font-display text-sm tracking-wider text-slate-300 hover:text-white hover:border-neon-blue/40 border border-white/10 transition-colors flex items-center gap-2"
              onClick={loadSampleRepo}
            >
              <Play className="w-4 h-4" />
              Sample GitHub Repo
            </button>
          </motion.div>

          {showGithubInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex gap-3 justify-center mb-8"
            >
              <input
                type="url"
                placeholder="https://github.com/user/project"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGithubSubmit()}
                className="glass px-4 py-3 rounded-lg w-80 font-mono text-sm text-white placeholder-slate-500
                           border border-neon-blue/30 focus:border-neon-blue focus:outline-none focus:shadow-neon"
              />
              <button className="btn-neon" onClick={handleGithubSubmit}>
                Analyze
              </button>
            </motion.div>
          )}

          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 mb-4">
              {error}
            </motion.p>
          )}
        </motion.div>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full mt-8"
        >
          {[
            { icon: Globe, title: '3D City Generation', desc: 'Every file becomes a building, every folder a district', color: 'neon-blue' },
            { icon: Code2, title: 'Smart Insights', desc: 'Rule-based AI analyzes complexity, debt, and risks', color: 'neon-purple' },
            { icon: Zap, title: 'Zero Cost AI', desc: 'Works offline with optional Ollama / LM Studio support', color: 'neon-green' },
          ].map((card, i) => (
            <motion.div
              key={card.title}
              whileHover={{ y: -5, scale: 1.02 }}
              className="glass rounded-xl p-5 text-left group cursor-default"
            >
              <card.icon className={`w-8 h-8 text-${card.color} mb-3 group-hover:scale-110 transition-transform`} />
              <h3 className="font-display text-sm tracking-wider uppercase mb-1">{card.title}</h3>
              <p className="text-slate-400 text-sm font-body">{card.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-between items-center glass border-t border-white/5">
        <span className="text-xs text-slate-500 font-mono">CODEVERSE v1.0 — Built for Hackathon Excellence</span>
        <div className="flex gap-4 text-xs text-slate-500 font-mono">
          <span>React</span><span>•</span><span>Three.js</span><span>•</span><span>TypeScript</span><span>•</span><span>Zero API Cost</span>
        </div>
      </div>
    </div>
  );
}
