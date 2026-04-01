'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Plus, LogOut, MessageSquare, Trash2,
  Send, Menu, X, ChevronRight, Sparkles
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { MessageBubble } from '@/components/ui/MessageBubble';
import { TypingIndicator } from '@/components/ui/TypingIndicator';
import { NewDebateModal } from '@/components/ui/NewDebateModal';
import { VoiceControls } from '@/components/ui/VoiceControls';
import { DebateSession, Message } from '@/types';

export default function DebatePage() {
  const { user, token, logout } = useAuth();
  const [sessions, setSessions] = useState<DebateSession[]>([]);
  const [activeSession, setActiveSession] = useState<DebateSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lastAiResponse, setLastAiResponse] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const authHeader = { Authorization: `Bearer ${token}` };

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/debate/sessions', { headers: authHeader });
      const data = await res.json();
      if (data.success) setSessions(data.data.sessions);
    } catch (e) { console.error(e); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const loadSession = async (session: DebateSession) => {
    setActiveSession(session);
    setSidebarOpen(false);
    try {
      const res = await fetch(`/api/debate/sessions/${session._id}`, { headers: authHeader });
      const data = await res.json();
      if (data.success) {
        setMessages(data.data.session.messages);
        setActiveSession(data.data.session);
      }
    } catch (e) { console.error(e); }
  };

  const createSession = async (topic: string, category: string) => {
    setModalLoading(true);
    try {
      const res = await fetch('/api/debate/sessions', {
        method: 'POST',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, category }),
      });
      const data = await res.json();
      if (data.success) {
        const newSession = data.data.session;
        setSessions(prev => [newSession, ...prev]);
        setActiveSession(newSession);
        setMessages([]);
        setShowModal(false);
        setSidebarOpen(false);

        // Auto-send opening message
        setTimeout(() => {
          sendMessage(`Chalo baat karte hain: ${topic}`, newSession._id);
        }, 500);
      }
    } catch (e) { console.error(e); }
    finally { setModalLoading(false); }
  };

  const deleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await fetch(`/api/debate/sessions/${sessionId}`, { method: 'DELETE', headers: authHeader });
    setSessions(prev => prev.filter(s => s._id !== sessionId));
    if (activeSession?._id === sessionId) {
      setActiveSession(null);
      setMessages([]);
    }
  };

  const sendMessage = async (text: string, sessionId?: string) => {
    const sid = sessionId || activeSession?._id;
    if (!sid || !text.trim()) return;

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setIsSending(true);

    try {
      const res = await fetch('/api/debate/chat', {
        method: 'POST',
        headers: { ...authHeader, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, message: text }),
      });
      const data = await res.json();
      if (data.success) {
        const aiMsg: Message = {
          role: 'assistant',
          content: data.data.reply,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, aiMsg]);
        setLastAiResponse(data.data.reply);
        // Update session list order
        fetchSessions();
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Yaar, kuch technical issue ho gaya. Thoda ruko aur phir try karo! 🔧',
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsTyping(false);
      setIsSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isSending) sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isSending) sendMessage(input);
    }
  };

  const categoryBadge = (cat: string) => {
    const map: Record<string, string> = { philosophy: '🧠', psychology: '💭', sociology: '⚖️' };
    return map[cat] || '💡';
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold gradient-text">VIVAD</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="btn-primary w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 relative z-10"
        >
          <Plus className="w-4 h-4" />
          <span>Naya Debate</span>
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {sessions.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-slate-600 text-xs">Koi debate nahi abhi tak</p>
            <p className="text-slate-700 text-xs mt-1">Upar "Naya Debate" click karo</p>
          </div>
        ) : (
          sessions.map(session => (
            <div
              key={session._id}
              onClick={() => loadSession(session)}
              className={`sidebar-item group flex items-start gap-2 p-3 rounded-xl cursor-pointer ${
                activeSession?._id === session._id
                  ? 'bg-indigo-500/10 border border-indigo-500/20'
                  : 'hover:bg-slate-800/50'
              }`}
            >
              <span className="text-base flex-shrink-0 mt-0.5">{categoryBadge(session.category)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate leading-snug">{session.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {new Date(session.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              </div>
              <button
                onClick={(e) => deleteSession(session._id, e)}
                className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all flex-shrink-0 p-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* User section */}
      <div className="p-4 border-t border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-sm font-bold text-slate-200">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.debateCount || 0} debates</p>
          </div>
          <button
            onClick={logout}
            className="text-slate-600 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen ambient-bg overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-72 flex-col glass border-r border-slate-800/50 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-72 glass z-50 lg:hidden flex flex-col"
            >
              <Sidebar />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800/50 glass flex-shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-400 hover:text-white">
            <Menu className="w-5 h-5" />
          </button>

          {activeSession ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-lg">{categoryBadge(activeSession.category)}</span>
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-slate-100 truncate">{activeSession.title}</h1>
                <span className={`text-xs badge-${activeSession.category} px-2 py-0.5 rounded-full`}>
                  {activeSession.category}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1">
              <Brain className="w-5 h-5 text-indigo-400" />
              <span className="text-sm font-semibold gradient-text">VIVAD</span>
            </div>
          )}
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {!activeSession ? (
            /* Welcome screen */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center max-w-lg mx-auto"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mb-6 glow-indigo">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Kya sochte ho, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>?
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Main VIVAD hoon — ek AI debater jo Nietzsche se Freud tak, Marx se Foucault tak,
                sab se inspired hai. Philosophy, psychology, sociology — kisi bhi topic pe ladte hain.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-sm relative z-10 group"
              >
                <Sparkles className="w-4 h-4" />
                <span>Pehla Debate Shuru Karo</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="mt-12 grid grid-cols-3 gap-3 w-full">
                {[
                  { emoji: '🧠', label: 'Philosophy', desc: 'Existence, free will, ethics' },
                  { emoji: '💭', label: 'Psychology', desc: 'Mind, trauma, identity' },
                  { emoji: '⚖️', label: 'Sociology', desc: 'Society, power, culture' },
                ].map((cat, i) => (
                  <div key={i} className="glass rounded-2xl p-4 text-center">
                    <div className="text-2xl mb-2">{cat.emoji}</div>
                    <div className="text-xs font-semibold text-slate-200">{cat.label}</div>
                    <div className="text-xs text-slate-500 mt-1">{cat.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          ) : (
            /* Chat messages */
            <div className="max-w-3xl mx-auto">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <MessageBubble
                    key={i}
                    message={msg}
                    isNew={i === messages.length - 1}
                  />
                ))}
                {isTyping && <TypingIndicator key="typing" />}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        {activeSession && (
          <div className="p-4 border-t border-slate-800/50 flex-shrink-0">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSubmit}>
                <div className="glass rounded-2xl p-3 flex items-end gap-3">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={e => {
                      setInput(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Apna point rakho... (Enter to send, Shift+Enter for new line)"
                    disabled={isSending}
                    rows={1}
                    className="flex-1 bg-transparent text-slate-200 text-sm resize-none outline-none placeholder-slate-600 max-h-[120px] min-h-[24px]"
                    style={{ height: '24px' }}
                  />

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <VoiceControls
                      onTranscript={(text) => setInput(prev => prev + text)}
                      aiResponse={lastAiResponse}
                      disabled={isSending}
                    />

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.9 }}
                      disabled={!input.trim() || isSending}
                      className="w-9 h-9 btn-primary rounded-xl flex items-center justify-center relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isSending ? (
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                    </motion.button>
                  </div>
                </div>

                <p className="text-center text-slate-700 text-xs mt-2">
                  VIVAD sirf philosophy, psychology & sociology pe debate karta hai
                </p>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* New Debate Modal */}
      <NewDebateModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onStart={createSession}
        isLoading={modalLoading}
      />
    </div>
  );
}
