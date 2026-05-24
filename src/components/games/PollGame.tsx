'use client';

import React from 'react';
import { Timer } from 'lucide-react';

interface PollGameProps {
  question: string;
  options: string[];
  tallies: Record<string, number>;
  secondsLeft: number;
  hasVoted: boolean;
  selectedOptionIndex: number | null;
  onVote: (index: number) => void;
}

export const PollGame: React.FC<PollGameProps> = ({
  question,
  options,
  tallies,
  secondsLeft,
  hasVoted,
  selectedOptionIndex,
  onVote,
}) => {
  // Compute total votes
  const totalVotes = Object.values(tallies).reduce((a, b) => a + b, 0);

  const getOptionPercentage = (index: number) => {
    if (totalVotes === 0) return 0;
    // Server might key tallies by index string or option text
    const votes = tallies[index.toString()] ?? tallies[options[index]] ?? 0;
    return Math.round((votes / totalVotes) * 100);
  };

  const getOptionCount = (index: number) => {
    return tallies[index.toString()] ?? tallies[options[index]] ?? 0;
  };

  return (
    <div className="p-5 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary space-y-4">
      {/* Game Header */}
      <div className="flex items-center justify-between">
        <span className="px-2.5 py-0.5 rounded-full bg-brand-amber/15 text-brand-amber text-[10px] font-extrabold uppercase tracking-wider">
          Live Poll
        </span>
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Timer size={14} className={secondsLeft < 10 ? 'text-red-500 animate-pulse' : 'text-zinc-400'} />
          <span className={`font-mono font-bold ${secondsLeft < 10 ? 'text-red-500' : 'text-zinc-300'}`}>
            {secondsLeft}s left
          </span>
        </div>
      </div>

      {/* Question */}
      <h3 className="text-sm font-bold text-zinc-100">{question}</h3>

      {/* Options List */}
      <div className="space-y-2.5">
        {options.map((option, index) => {
          const percentage = getOptionPercentage(index);
          const votesCount = getOptionCount(index);
          const isSelected = selectedOptionIndex === index;

          return (
            <button
              key={index}
              disabled={hasVoted}
              onClick={() => onVote(index)}
              className={`w-full relative overflow-hidden text-left p-3 rounded-lg border text-xs font-semibold transition disabled:cursor-not-allowed select-none cursor-pointer ${
                isSelected
                  ? 'border-brand-amber text-brand-amber bg-brand-amber/5'
                  : hasVoted
                  ? 'border-zinc-900 text-zinc-500'
                  : 'border-zinc-850 bg-zinc-900/30 hover:bg-zinc-900 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {/* Progress bar background fill (visible after voting) */}
              {hasVoted && (
                <div
                  className="absolute left-0 top-0 bottom-0 bg-brand-amber/5 transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              )}

              {/* Text details */}
              <div className="relative flex justify-between items-center z-10">
                <span>{option}</span>
                {hasVoted && (
                  <span className="font-mono text-[10px] text-text-muted">
                    {percentage}% ({votesCount})
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {hasVoted && (
        <p className="text-[10px] text-center text-text-muted font-bold tracking-wide uppercase pt-1">
          Thank you for voting • Total Votes: {totalVotes}
        </p>
      )}
    </div>
  );
};
export default PollGame;
