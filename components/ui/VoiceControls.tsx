'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  onTranscript: (text: string) => void;
  aiResponse?: string;
  disabled?: boolean;
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export function VoiceControls({ onTranscript, aiResponse, disabled }: Props) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      setSupported(!!SR && !!window.speechSynthesis);
    }
  }, []);

  const speakText = useCallback((text: string) => {
    if (!ttsEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    // Strip markdown-ish formatting
    const clean = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/<[^>]+>/g, '')
      .slice(0, 500); // Limit for TTS

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled]);

  useEffect(() => {
    if (aiResponse && ttsEnabled) {
      speakText(aiResponse);
    }
  }, [aiResponse, ttsEnabled, speakText]);

  const startListening = () => {
    if (!supported) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      onTranscript(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  if (!supported) return null;

  return (
    <div className="flex items-center gap-2">
      {/* TTS toggle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          setTtsEnabled(!ttsEnabled);
          if (isSpeaking) stopSpeaking();
        }}
        title={ttsEnabled ? 'TTS On (click to disable)' : 'Enable voice responses'}
        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
          ttsEnabled
            ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
            : 'glass-light text-slate-500 hover:text-slate-300'
        }`}
      >
        {isSpeaking ? (
          <VolumeX className="w-3.5 h-3.5" onClick={stopSpeaking} />
        ) : (
          <Volume2 className="w-3.5 h-3.5" />
        )}
      </motion.button>

      {/* STT button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={isListening ? stopListening : startListening}
        disabled={disabled}
        title={isListening ? 'Stop listening' : 'Speak your debate point'}
        className={`relative w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 ${
          isListening
            ? 'bg-red-500/20 text-red-400 border border-red-500/40'
            : 'glass-light text-slate-500 hover:text-slate-300'
        } ${isListening ? 'voice-active' : ''}`}
      >
        {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
      </motion.button>
    </div>
  );
}
