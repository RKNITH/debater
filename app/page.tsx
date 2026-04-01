'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brain, Zap, MessageSquare, Mic, BookOpen, ArrowRight, Sparkles, Users } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { STARTER_TOPICS } from '@/lib/debateAI';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) router.push('/debate');
  }, [user, isLoading, router]);

  if (isLoading) return (
    <div className="min-h-screen ambient-bg flex items-center justify-center">
      <div className="flex gap-2">
        {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-indigo-500 typing-dot" style={{animationDelay:`${i*0.2}s`}} />)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen ambient-bg relative overflow-hidden">
      <div className="fixed top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-indigo-600/5 blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none" />

      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight"><span className="gradient-text">VIVAD</span></span>
        </motion.div>
        <motion.div initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} className="flex items-center gap-3">
          <Link href="/login" className="text-slate-400 hover:text-white text-sm font-medium transition-colors px-4 py-2">Login</Link>
          <Link href="/register" className="btn-primary px-5 py-2 rounded-xl text-sm relative z-10">Start Debating</Link>
        </motion.div>
      </nav>

      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-16 pb-24 text-center">
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
          className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-xs text-indigo-300 font-medium mb-8">
          <Sparkles className="w-3 h-3" />
          <span>Powered by Claude · Philosophy × Psychology × Sociology</span>
        </motion.div>

        <motion.h1 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.1}}
          className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
          <span className="text-slate-100">Baat karo </span><span className="gradient-text">duniya ke</span>
          <br /><span className="gradient-text">greatest thinkers</span><span className="text-slate-100"> se</span>
        </motion.h1>

        <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.2}}
          className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          VIVAD ek AI debater hai jo Nietzsche, Freud, Marx — sab ke ideas se trained hai.
          Sharp, Hinglish mein, aur intellectually brutal. Ready ho?
        </motion.p>

        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.3}}
          className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/register" className="btn-primary inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base relative z-10 group">
            <span>Debate Shuru Karo</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/login" className="glass inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base text-slate-300 hover:text-white transition-colors">
            <span>Already a thinker?</span>
          </Link>
        </motion.div>
      </section>

      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: <Brain className="w-5 h-5" />, title: 'Deep Philosophy', desc: 'Nietzsche, Kant, Sartre — sab present hain. Real arguments, real references.', g: 'from-indigo-500/10 to-violet-500/10', b: 'border-indigo-500/20' },
            { icon: <Mic className="w-5 h-5" />, title: 'Voice Debate', desc: 'Bol ke baat karo. Speech-to-text aur text-to-speech — bilkul natural.', g: 'from-pink-500/10 to-rose-500/10', b: 'border-pink-500/20' },
            { icon: <Zap className="w-5 h-5" />, title: 'Hinglish Tone', desc: '"Are bhai samajh na…" — ek smart dost ki tarah, academic lecture nahi.', g: 'from-amber-500/10 to-orange-500/10', b: 'border-amber-500/20' },
            { icon: <MessageSquare className="w-5 h-5" />, title: 'Real-time Chat', desc: 'Typing indicators, smooth animations, full conversation memory.', g: 'from-teal-500/10 to-cyan-500/10', b: 'border-teal-500/20' },
            { icon: <BookOpen className="w-5 h-5" />, title: 'Inline References', desc: '"Ye baat Freud bhi bolte the…" — har argument mein scholarly backing.', g: 'from-violet-500/10 to-purple-500/10', b: 'border-violet-500/20' },
            { icon: <Users className="w-5 h-5" />, title: 'Your History', desc: 'Sare debate sessions save hote hain. Kisi bhi purani debate pe wapas jao.', g: 'from-green-500/10 to-emerald-500/10', b: 'border-green-500/20' },
          ].map((f, i) => (
            <motion.div key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.4,delay:0.1*i+0.4}}
              className={`glass rounded-2xl p-6 bg-gradient-to-br ${f.g} border ${f.b}`}>
              <div className="text-indigo-400 mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
        <motion.h2 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.8}}
          className="text-2xl font-bold text-center mb-8">
          <span className="text-slate-400 font-normal">Popular debates — </span>
          <span className="gradient-text">shuru karo yahan se</span>
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STARTER_TOPICS.map((topic, i) => (
            <motion.div key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.4,delay:0.1*i+0.9}}>
              <Link href="/register" className="block glass rounded-2xl p-5 hover:border-indigo-500/40 transition-all group">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{topic.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors leading-snug mb-1">{topic.title}</p>
                    <p className="text-xs text-slate-500">{topic.description}</p>
                    <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full badge-${topic.category}`}>{topic.category}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-slate-800/50 py-8 text-center text-slate-600 text-sm">
        <p>VIVAD — Debate smarter. Think deeper. <span className="gradient-text-subtle font-medium">सत्यमेव जयते</span></p>
      </footer>
    </div>
  );
}
