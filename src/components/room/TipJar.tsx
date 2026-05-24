'use client';

import React, { useState, useEffect } from 'react';
import { TipButton } from '../tips/TipButton';
import { Heart, X, Loader2 } from 'lucide-react';

interface TipJarProps {
  roomId: string;
}

export const TipJar: React.FC<TipJarProps> = ({ roomId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const interval = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldown]);

  const handleTipSuccess = () => {
    setCooldown(30); // 30-second cooldown to prevent spamming
    setIsOpen(false);
    setCustomAmount('');
    alert('Thank you for your tip!');
  };

  const parsedCustomAmount = parseFloat(customAmount);
  const isCustomValid =
    !isNaN(parsedCustomAmount) &&
    parsedCustomAmount > 0 &&
    parsedCustomAmount <= 10000;

  return (
    <div className="relative">
      {/* Main Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={cooldown > 0}
        className="flex items-center gap-2 px-4 py-2 border border-transparent rounded-full font-bold text-xs text-black bg-brand-amber hover:bg-brand-amber-hover transition shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_20px_rgba(245,158,11,0.45)] select-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <Heart size={14} className="fill-black" />
        <span>{cooldown > 0 ? `Tipped (Wait ${cooldown}s)` : 'Send Tip'}</span>
      </button>

      {/* Popover overlay */}
      {isOpen && (
        <div className="absolute right-0 bottom-12 w-64 p-4 rounded-xl border border-zinc-900 bg-zinc-950 shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between mb-3.5">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Support the Stream
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-zinc-500 hover:text-text-primary transition"
            >
              <X size={14} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Presets */}
            <div className="grid grid-cols-3 gap-2">
              <TipButton amount={10} roomId={roomId} onSuccess={handleTipSuccess} />
              <TipButton amount={50} roomId={roomId} onSuccess={handleTipSuccess} />
              <TipButton amount={100} roomId={roomId} onSuccess={handleTipSuccess} />
            </div>

            <div className="relative flex items-center">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-zinc-900"></div>
              </div>
              <div className="relative flex justify-center w-full text-xs uppercase">
                <span className="bg-zinc-950 px-2 text-zinc-600 font-bold">Or Custom</span>
              </div>
            </div>

            {/* Custom Input */}
            <div className="space-y-2">
              <div className="relative rounded-lg">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <span className="text-zinc-600 text-xs">₹</span>
                </div>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Custom amount"
                  className="block w-full rounded-lg border border-zinc-900 bg-zinc-900/50 py-2.5 pl-7 pr-3 text-xs text-text-primary placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber"
                  min={1}
                  max={10000}
                />
              </div>

              {customAmount && !isCustomValid && (
                <p className="text-[10px] text-red-500 font-medium">
                  Enter an amount between ₹1 and ₹10,000.
                </p>
              )}

              {isCustomValid && (
                <TipButton
                  amount={parsedCustomAmount}
                  roomId={roomId}
                  onSuccess={handleTipSuccess}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default TipJar;
