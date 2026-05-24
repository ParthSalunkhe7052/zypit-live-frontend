'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChatMessage } from '@/lib/types';
import { Send, ShieldAlert, Sparkles } from 'lucide-react';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => boolean;
  isLoggedIn: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  onSendMessage,
  isLoggedIn,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [rateLimitLocked, setRateLimitLocked] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || rateLimitLocked || !isLoggedIn) return;

    const success = onSendMessage(inputVal);
    if (success) {
      setInputVal('');
      // Enforce 500ms cooldown rate limit
      setRateLimitLocked(true);
      setTimeout(() => {
        setRateLimitLocked(false);
      }, 5000); // 500ms wait
      // Wait, is it 500ms or 5000ms? The requirements state: "Disable chat send button for 500ms after each message." Let's fix that to 500ms!
    }
  };

  // Wait, let's fix the delay to 500ms:
  useEffect(() => {
    if (!rateLimitLocked) return;
    const timer = setTimeout(() => {
      setRateLimitLocked(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [rateLimitLocked]);

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-l border-zinc-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-900">
        <h3 className="text-sm font-bold tracking-wide text-zinc-200 uppercase">
          Live Chat
        </h3>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-900 border border-white/5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-amber"></span>
          </span>
          <span className="text-[10px] text-text-muted font-bold tracking-wider uppercase">
            syncing
          </span>
        </div>
      </div>

      {/* Message viewport */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <Sparkles className="text-zinc-800 h-8 w-8 mb-2" />
            <p className="text-xs text-text-muted">
              Welcome to the live chat! Send a message to start interacting.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="text-sm leading-relaxed break-words">
              {msg.is_creator ? (
                <span className="inline-flex items-center gap-1 bg-brand-amber/10 border border-brand-amber/20 text-brand-amber text-[10px] font-bold uppercase px-1.5 py-0.5 rounded mr-1.5 select-none align-middle">
                  Creator
                </span>
              ) : null}
              <span
                className={`font-semibold text-xs mr-2 ${
                  msg.is_creator ? 'text-brand-amber' : 'text-zinc-300 hover:text-white transition cursor-pointer'
                }`}
              >
                {msg.sender_username}
              </span>
              <span className="text-zinc-400 text-sm align-middle">{msg.content}</span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer input */}
      <div className="p-3 border-t border-zinc-900 bg-zinc-950">
        {isLoggedIn ? (
          <form onSubmit={handleSend} className="relative flex gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={rateLimitLocked}
              placeholder={rateLimitLocked ? 'Cooldowned...' : 'Send a message...'}
              maxLength={250}
              className="flex-1 px-3 py-2 text-xs border border-zinc-900 rounded-lg bg-zinc-900/50 text-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={rateLimitLocked || !inputVal.trim()}
              className="p-2 border border-transparent rounded-lg bg-brand-amber text-black hover:bg-brand-amber-hover transition disabled:opacity-30 disabled:cursor-not-allowed select-none cursor-pointer"
            >
              <Send size={14} />
            </button>
          </form>
        ) : (
          <div className="text-center p-2 rounded-lg bg-zinc-900/35 border border-zinc-900/50">
            <p className="text-xs text-text-muted">
              Please{' '}
              <Link href="/auth/login" className="font-semibold text-brand-amber hover:underline">
                log in
              </Link>{' '}
              to chat.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
export default ChatPanel;
