'use client';

import React from 'react';
import { Users } from 'lucide-react';

interface PresenceCountProps {
  count: number;
}

export const PresenceCount: React.FC<PresenceCountProps> = ({ count }) => {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/5 shadow-md">
      <div className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </div>
      <Users size={14} className="text-zinc-400" />
      <span className="text-xs font-mono font-semibold text-zinc-200">
        {count.toLocaleString()}
      </span>
      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
        viewing
      </span>
    </div>
  );
};
export default PresenceCount;
