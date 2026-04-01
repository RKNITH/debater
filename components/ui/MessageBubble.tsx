'use client';

import { motion } from 'framer-motion';
import { Message } from '@/types';
import { useAuth } from '@/components/AuthProvider';

interface Props {
  message: Message;
  isNew?: boolean;
}

function formatContent(content: string) {
  // Bold text: **text**
  let formatted = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Italic: *text*
  formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Line breaks
  formatted = formatted.replace(/\n/g, '<br />');
  return formatted;
}

export function MessageBubble({ message, isNew }: Props) {
  const { user } = useAuth();
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-start gap-3 mb-5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
        isUser
          ? 'bg-gradient-to-br from-slate-600 to-slate-700 text-slate-200'
          : 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white'
      }`}>
        {isUser ? (user?.name?.[0]?.toUpperCase() || 'U') : 'V'}
      </div>

      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Name */}
        <span className="text-xs text-slate-500 px-1">
          {isUser ? user?.name || 'You' : 'VIVAD'}
        </span>

        {/* Bubble */}
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-tr-sm'
            : 'glass text-slate-200 rounded-tl-sm'
        }`}>
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div
              className="prose-debate"
              dangerouslySetInnerHTML={{ __html: formatContent(message.content) }}
            />
          )}
        </div>

        {/* Time */}
        <span className="text-xs text-slate-600 px-1">
          {new Date(message.timestamp).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </motion.div>
  );
}
