'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { STARTER_TOPICS } from '@/lib/debateAI';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStart: (topic: string, category: string) => void;
  isLoading?: boolean;
}

export function NewDebateModal({ isOpen, onClose, onStart, isLoading }: Props) {
  const [topic, setTopic] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('philosophy');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onStart(topic.trim(), selectedCategory);
    }
  };

  const handleStarterTopic = (t: typeof STARTER_TOPICS[0]) => {
    onStart(t.title, t.category);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative glass rounded-3xl p-6 w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Naya Debate</h2>
                <p className="text-slate-400 text-sm mt-0.5">Koi bhi philosophical topic chuno</p>
              </div>
              <button onClick={onClose} className="w-8 h-8 glass-light rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Custom topic input */}
            <form onSubmit={handleSubmit} className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-2">Apna topic likho</label>
              <textarea
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Kya consciousness sirf brain ka byproduct hai?"
                rows={2}
                className="input-vivad w-full px-4 py-3 rounded-xl text-sm resize-none"
              />

              {/* Category selector */}
              <div className="flex gap-2 mt-3 mb-4">
                {(['philosophy', 'psychology', 'sociology'] as const).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all capitalize border ${
                      selectedCategory === cat
                        ? `badge-${cat} scale-105`
                        : 'glass-light text-slate-500 border-transparent hover:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!topic.trim() || isLoading}
                className="btn-primary w-full py-3 rounded-xl text-sm relative z-10 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Shuru ho raha hai...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Debate Shuru Karo</span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-700/50" />
              <span className="text-slate-500 text-xs">ya popular topic chuno</span>
              <div className="flex-1 h-px bg-slate-700/50" />
            </div>

            {/* Starter topics */}
            <div className="grid grid-cols-1 gap-2">
              {STARTER_TOPICS.map((t, i) => (
                <button
                  key={i}
                  onClick={() => handleStarterTopic(t)}
                  disabled={isLoading}
                  className="glass-light rounded-2xl p-3 text-left hover:border-indigo-500/30 transition-all group disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{t.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 group-hover:text-indigo-300 transition-colors truncate">{t.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 badge-${t.category}`}>{t.category}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
