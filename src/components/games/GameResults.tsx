'use client';

import React from 'react';
import { Award, Frown, Users, User, HelpCircle } from 'lucide-react';

interface GameResultsProps {
  gameType: 'poll' | 'trivia' | 'vvc';
  result: {
    winner?: string | null;
    correct_answer?: string;
    total_votes?: number;
    leaderboard?: any[];
  } | null;
}

export const GameResults: React.FC<GameResultsProps> = ({ gameType, result }) => {
  if (!result) return null;

  const isNoVotes = result.total_votes === 0 || result.winner === null;

  return (
    <div className="p-6 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary text-center space-y-4 max-w-sm mx-auto shadow-2xl animate-in fade-in zoom-in duration-200">
      {/* Game Type Header */}
      <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-white/5 text-zinc-450 text-[10px] font-extrabold uppercase tracking-wider">
        {gameType} Result
      </span>

      {isNoVotes ? (
        <div className="space-y-2 py-2">
          <div className="mx-auto h-12 w-12 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500">
            <Frown size={22} />
          </div>
          <h3 className="text-sm font-bold text-zinc-300">No Votes Cast</h3>
          <p className="text-xs text-text-muted">
            The active game concluded with zero audience participation.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="mx-auto h-12 w-12 bg-brand-amber/15 border border-brand-amber/30 rounded-full flex items-center justify-center text-brand-amber animate-bounce">
            <Award size={24} />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-black uppercase text-brand-amber tracking-wide">
              Game Finished
            </h3>
            {gameType === 'poll' && (
              <p className="text-xs text-text-muted">
                Poll successfully tallied with{' '}
                <span className="text-zinc-200 font-bold">{result.total_votes || 0}</span> votes.
              </p>
            )}
            
            {gameType === 'trivia' && result.correct_answer && (
              <div className="text-xs space-y-1 text-text-muted">
                <p>
                  Correct Answer:{' '}
                  <span className="text-emerald-400 font-bold">{result.correct_answer}</span>
                </p>
              </div>
            )}

            {gameType === 'vvc' && (
              <p className="text-xs text-text-muted">
                Winner:{' '}
                <span className="text-white font-extrabold capitalize">
                  {result.winner === 'audience' ? 'Audience 👥' : 'Creator 👤'}
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default GameResults;
