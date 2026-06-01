import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, Sparkles } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { ADVISOR_SUGGESTIONS } from '../utils/constants';
import { getLocalAIConfig } from '../services/localAI';

export default function AdvisorRobot() {
  const { advisorOpen, toggleAdvisor, advisorMessages, askAdvisor } = useAppStore();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiConfig = getLocalAIConfig();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [advisorMessages]);

  const handleAsk = async (question: string) => {
    if (!question.trim() || thinking) return;
    setInput('');
    setThinking(true);
    await askAdvisor(question);
    setThinking(false);
  };

  return (
    <>
      {/* Floating robot button */}
      <motion.button
        onClick={toggleAdvisor}
        className="absolute bottom-4 right-4 z-30 w-16 h-16 rounded-full flex items-center justify-center pointer-events-auto"
        style={{
          background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(168,85,247,0.2))',
          border: '2px solid rgba(0,212,255,0.5)',
          boxShadow: '0 0 30px rgba(0,212,255,0.3)',
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{ y: [0, -8, 0] }}
        transition={{ y: { duration: 3, repeat: Infinity } }}
      >
        <Bot className="w-8 h-8 text-neon-blue" />
        {!advisorOpen && (
          <motion.div
            className="absolute -top-1 -right-1 w-4 h-4 bg-neon-green rounded-full"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}
      </motion.button>

      {/* Holographic robot visual when open */}
      <AnimatePresence>
        {advisorOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 50 }}
            className="absolute bottom-24 right-4 z-30 w-96 panel-slide flex flex-col max-h-[70vh]"
          >
            {/* Header with hologram effect */}
            <div className="p-4 border-b border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/5 to-neon-purple/5" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotateY: [0, 360] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #00d4ff33, #a855f733)' }}
                  >
                    <Bot className="w-6 h-6 text-neon-blue" />
                  </motion.div>
                  <div>
                    <h3 className="font-display text-sm tracking-wider neon-text">AI Advisor</h3>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {aiConfig.available ? 'Local AI (Ollama/LM Studio)' : 'Rule-Based Engine'}
                    </p>
                  </div>
                </div>
                <button onClick={toggleAdvisor} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[400px]">
              {advisorMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-lg text-sm ${
                      msg.role === 'user'
                        ? 'bg-neon-blue/10 border border-neon-blue/30 text-slate-200'
                        : 'glass border border-neon-purple/20'
                    }`}
                  >
                    <div className="whitespace-pre-wrap font-body" dangerouslySetInnerHTML={{
                      __html: msg.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-neon-blue">$1</strong>')
                        .replace(/\n/g, '<br/>'),
                    }} />
                  </div>
                </motion.div>
              ))}
              {thinking && (
                <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-neon-purple text-sm font-mono">
                  Analyzing codebase...
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            <div className="px-4 pb-2 flex flex-wrap gap-1">
              {ADVISOR_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleAsk(s)}
                  className="text-[10px] px-2 py-1 rounded-full glass hover:border-neon-blue/50 border border-white/5 text-slate-400 hover:text-neon-blue transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/10 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk(input)}
                placeholder="Ask about your codebase..."
                className="flex-1 bg-slate-850/50 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-blue/50 font-body"
              />
              <button
                onClick={() => handleAsk(input)}
                disabled={thinking}
                className="p-2 rounded-lg bg-neon-blue/20 border border-neon-blue/50 text-neon-blue hover:bg-neon-blue/30 transition-colors disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
