'use client';

import React from 'react';
import { Medal, Award } from 'lucide-react';

interface LeaderboardUser {
  username: string;
  score: number;
}

interface LeaderboardProps {
  entries: LeaderboardUser[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ entries }) => {
  if (!entries || entries.length === 0) {
    return (
      <div className="text-center p-4">
        <p className="text-xs text-text-muted">No trivia entries recorded.</p>
      </div>
    );
  }

  // Sort entries descending just in case
  const sorted = [...entries].sort((a, b) => b.score - a.score).slice(0, 5);

  return (
    <div className="space-y-3.5 max-w-sm mx-auto p-4 rounded-xl border border-zinc-900 bg-zinc-950">
      <div className="flex items-center gap-2 pb-2 border-b border-zinc-900">
        <Award className="text-brand-amber" size={16} />
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Trivia Leaderboard
        </h4>
      </div>

      <div className="space-y-2">
        {sorted.map((entry, index) => {
          const rank = index + 1;
          const isTopThree = rank <= 3;

          return (
            <div
              key={entry.username}
              className={`flex items-center justify-between p-2 rounded-lg border transition ${
                rank === 1
                  ? 'bg-amber-500/5 border-amber-500/20 text-amber-300'
                  : rank === 2
                  ? 'bg-zinc-300/5 border-zinc-300/10 text-zinc-200'
                  : rank === 3
                  ? 'bg-amber-700/5 border-amber-700/10 text-amber-600'
                  : 'bg-zinc-900/10 border-transparent text-text-muted'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-5 text-center font-mono text-xs font-extrabold">
                  {isTopThree ? (
                    <Medal
                      size={14}
                      className={
                        rank === 1
                          ? 'text-amber-400 inline'
                          : rank === 2
                          ? 'text-zinc-300 inline'
                          : 'text-amber-700 inline'
                      }
                    />
                  ) : (
                    `#${rank}`
                  )}
                </span>
                <span className="text-xs font-bold truncate max-w-[120px]">
                  {entry.username}
                </span>
              </div>
              
              <span className="text-xs font-mono font-extrabold">
                {entry.score} pts
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Leaderboard;
