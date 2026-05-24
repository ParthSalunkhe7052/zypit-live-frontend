'use client';

import React from 'react';
import { Timer, Swords, User, Users } from 'lucide-react';

interface VvcGameProps {
  question: string;
  options: string[];
  tallies: Record<string, number>;
  secondsLeft: number;
  hasVoted: boolean;
  selectedOptionIndex: number | null;
  onVote: (index: number) => void;
  result: {
    creator_answer?: string;
    creator_answer_index?: number;
    audience_answer?: string;
    audience_answer_index?: number;
    winner?: 'creator' | 'audience' | null;
  } | null;
}

export const VvcGame: React.FC<VvcGameProps> = ({
  question,
  options,
  tallies,
  secondsLeft,
  hasVoted,
  selectedOptionIndex,
  onVote,
  result,
}) => {
  const isRevealed = !!result;
  const totalVotes = Object.values(tallies).reduce((a, b) => a + b, 0);

  const getOptionPercentage = (index: number) => {
    if (totalVotes === 0) return 0;
    const votes = tallies[index.toString()] ?? tallies[options[index]] ?? 0;
    return Math.round((votes / totalVotes) * 100);
  };

  const getOptionCount = (index: number) => {
    return tallies[index.toString()] ?? tallies[options[index]] ?? 0;
  };

  // Extract answers
  let creatorIndex: number | null = null;
  let audienceIndex: number | null = null;

  if (result) {
    if (result.creator_answer_index !== undefined) {
      creatorIndex = result.creator_answer_index;
    } else if (result.creator_answer !== undefined) {
      creatorIndex = options.indexOf(result.creator_answer);
    }

    if (result.audience_answer_index !== undefined) {
      audienceIndex = result.audience_answer_index;
    } else if (result.audience_answer !== undefined) {
      audienceIndex = options.indexOf(result.audience_answer);
    }
  }

  return (
    <div className="p-5 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary space-y-4">
      {/* Game Header */}
      <div className="flex items-center justify-between">
        <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
          <Swords size={10} />
          <span>Viewer vs Creator</span>
        </span>
        {!isRevealed && (
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Timer size={14} className={secondsLeft < 10 ? 'text-red-500 animate-pulse' : 'text-zinc-400'} />
            <span className={`font-mono font-bold ${secondsLeft < 10 ? 'text-red-500' : 'text-zinc-300'}`}>
              {secondsLeft}s left
            </span>
          </div>
        )}
      </div>

      {/* Question */}
      <h3 className="text-sm font-bold text-zinc-100">{question}</h3>

      {/* Options List */}
      <div className="space-y-2.5">
        {options.map((option, index) => {
          const percentage = getOptionPercentage(index);
          const votesCount = getOptionCount(index);
          const isSelected = selectedOptionIndex === index;
          const isCreatorChoice = isRevealed && creatorIndex === index;
          const isAudienceChoice = isRevealed && audienceIndex === index;

          let optionStyle = 'border-zinc-850 bg-zinc-900/30 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700';

          if (isRevealed) {
            if (isCreatorChoice && isAudienceChoice) {
              optionStyle = 'border-purple-550/40 bg-purple-500/10 text-purple-300';
            } else if (isCreatorChoice) {
              optionStyle = 'border-amber-500/35 bg-amber-500/10 text-amber-300';
            } else if (isAudienceChoice) {
              optionStyle = 'border-blue-500/35 bg-blue-500/10 text-blue-300';
            } else {
              optionStyle = 'border-zinc-900/50 bg-zinc-950 text-zinc-650 opacity-40';
            }
          } else if (isSelected) {
            optionStyle = 'border-brand-amber text-brand-amber bg-brand-amber/5';
          }

          return (
            <button
              key={index}
              disabled={hasVoted || isRevealed}
              onClick={() => onVote(index)}
              className={`w-full relative overflow-hidden text-left p-3 rounded-lg border text-xs font-semibold transition disabled:cursor-not-allowed select-none cursor-pointer ${optionStyle}`}
            >
              {/* Progress bar background fill (visible during voting or if revealed as audience choice) */}
              {!isRevealed && hasVoted && (
                <div
                  className="absolute left-0 top-0 bottom-0 bg-white/5 transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              )}
              {isRevealed && isAudienceChoice && (
                <div
                  className="absolute left-0 top-0 bottom-0 bg-blue-500/5 transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              )}

              {/* Text details */}
              <div className="relative flex justify-between items-center z-10">
                <span>{option}</span>
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-text-muted">
                  {isRevealed && isCreatorChoice && (
                    <span className="flex items-center gap-0.5 bg-amber-500/20 text-brand-amber px-1.5 py-0.5 rounded text-[8px] uppercase font-bold">
                      <User size={8} /> Creator
                    </span>
                  )}
                  {isRevealed && isAudienceChoice && (
                    <span className="flex items-center gap-0.5 bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded text-[8px] uppercase font-bold">
                      <Users size={8} /> Audience
                    </span>
                  )}
                  {hasVoted && <span>{percentage}% ({votesCount})</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dramatic Reveal */}
      {isRevealed && (
        <div className="pt-2 text-center">
          <div
            className={`p-3.5 rounded-lg border font-black uppercase tracking-wider text-sm transition animate-pulse ${
              result?.winner === 'audience'
                ? 'bg-blue-500/10 text-blue-400 border-blue-500/25 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                : result?.winner === 'creator'
                ? 'bg-amber-500/10 text-brand-amber border-amber-500/25 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                : 'bg-zinc-900/40 text-zinc-400 border-zinc-900'
            }`}
          >
            {result?.winner === 'audience' && '🏆 Audience Wins!'}
            {result?.winner === 'creator' && '🏆 Creator Wins!'}
            {result?.winner === null && '🤝 It is a Tie!'}
          </div>
        </div>
      )}
    </div>
  );
};
export default VvcGame;
