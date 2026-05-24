'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Trophy } from 'lucide-react';
import { WSEvent } from '@/lib/types';

interface TipReceivedPayload {
  sender_username: string;
  amount: number;
}

interface TipAnimationProps {
  lastMessage: WSEvent | null;
}

export const TipAnimation: React.FC<TipAnimationProps> = ({ lastMessage }) => {
  const [activeTip, setActiveTip] = useState<{
    id: string;
    sender: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    if (!lastMessage) return;

    const { type, payload } = lastMessage;

    if (type === 'tip.received') {
      const tipData: TipReceivedPayload = payload;
      
      // Set active tip to trigger animation
      setActiveTip({
        id: Math.random().toString(36).substring(7),
        sender: tipData.sender_username,
        amount: tipData.amount,
      });

      // Play notification beep sound if available
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Note: browser might block audio if user hasn't interacted, catch error quietly
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        // Short, pleasant chime
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
        
        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } catch (e) {
        console.warn('Audio play blocked or unsupported:', e);
      }
    }
  }, [lastMessage]);

  useEffect(() => {
    if (!activeTip) return;

    // Show the banner for 3.5 seconds
    const timer = setTimeout(() => {
      setActiveTip(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [activeTip]);

  return (
    <div className="absolute top-4 left-0 right-0 z-50 pointer-events-none flex justify-center">
      <AnimatePresence>
        {activeTip && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="flex items-center gap-3 px-6 py-3.5 rounded-xl border border-brand-amber/30 bg-black/90 backdrop-blur-md shadow-[0_0_30px_rgba(245,158,11,0.25)] relative overflow-hidden max-w-sm pointer-events-auto"
          >
            {/* Animated Golden Shimmer background */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-amber/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite] pointer-events-none" />

            <div className="flex-shrink-0 bg-brand-amber/20 border border-brand-amber/30 p-2 rounded-lg text-brand-amber shadow-[0_0_10px_rgba(245,158,11,0.15)]">
              <Trophy size={18} className="animate-pulse" />
            </div>

            <div className="flex-1">
              <p className="text-[10px] uppercase font-bold text-brand-amber tracking-widest flex items-center gap-1">
                <span>NEW TIP RECEIVED</span>
                <Sparkles size={10} className="text-amber-400" />
              </p>
              <h4 className="text-sm font-extrabold text-zinc-100">
                {activeTip.sender}
              </h4>
              <p className="text-xs text-text-muted">
                sent <span className="text-brand-amber font-mono font-bold">₹{activeTip.amount}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default TipAnimation;
