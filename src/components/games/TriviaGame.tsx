'use client';

import React from 'react';
import { Timer, Check, X, Trophy } from 'lucide-react';
import { Leaderboard } from '../room/Leaderboard';

interface TriviaGameProps {
  question: string;
  options: string[];
  secondsLeft: number;
  hasVoted: boolean;
  selectedOptionIndex: number | null;
  onVote: (index: number) => void;
  result: {
    correct_answer_index?: number;
    correct_answer?: string;
    leaderboard?: Array<{ username: string; score: number }>;
  } | null;
}

export const TriviaGame: React.FC<TriviaGameProps> = ({
  question,
  options,
  secondsLeft,
  hasVoted,
  selectedOptionIndex,
  onVote,
  result,
}) => {
  const isRevealed = !!result;
  
  // Extract correct answer index
  let correctIndex: number | null = null;
  if (result) {
    if (result.correct_answer_index !== undefined) {
      correctIndex = result.correct_answer_index;
    } else if (result.correct_answer !== undefined) {
      correctIndex = options.indexOf(result.correct_answer);
    }
  }

  const isUserCorrect =
    isRevealed && selectedOptionIndex !== null && selectedOptionIndex === correctIndex;

  return (
    <div className="p-5 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary space-y-4">
      {/* Game Header */}
      <div className="flex items-center justify-between">
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-brand-amber text-[10px] font-extrabold uppercase tracking-wider">
          Trivia Challenge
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
          const isSelected = selectedOptionIndex === index;
          const isOptionCorrect = isRevealed && correctIndex === index;
          const isOptionWrong = isRevealed && isSelected && correctIndex !== index;

          let buttonStyle = 'border-zinc-850 bg-zinc-900/30 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700';

          if (isRevealed) {
            if (isOptionCorrect) {
              buttonStyle = 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400';
            } else if (isOptionWrong) {
              buttonStyle = 'border-red-500/30 bg-red-500/10 text-red-400';
            } else {
              buttonStyle = 'border-zinc-900/50 bg-zinc-950 text-zinc-650 opacity-40';
            }
          } else if (isSelected) {
            buttonStyle = 'border-brand-amber text-brand-amber bg-brand-amber/5';
          }

          return (
            <button
              key={index}
              disabled={hasVoted || isRevealed}
              onClick={() => onVote(index)}
              className={`w-full text-left p-3 rounded-lg border text-xs font-semibold transition disabled:cursor-not-allowed select-none cursor-pointer flex justify-between items-center ${buttonStyle}`}
            >
              <span>{option}</span>
              {isRevealed && isOptionCorrect && <Check size={14} className="text-emerald-400" />}
              {isRevealed && isOptionWrong && <X size={14} className="text-red-400" />}
            </button>
          );
        })}
      </div>

      {/* Result feedback panel */}
      {isRevealed && (
        <div className="pt-2 space-y-4">
          <div
            className={`p-3 rounded-lg text-center text-xs font-bold ${
              isUserCorrect
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : selectedOptionIndex === null
                ? 'bg-zinc-900/50 text-zinc-400 border border-zinc-900'
                : 'bg-red-500/10 text-red-400 border border-red-500/20'
            }`}
          >
            {isUserCorrect
              ? 'Correct! +10 Points'
              : selectedOptionIndex === null
              ? "Time's Up! You didn't vote."
              : 'Wrong Answer! Better luck next time.'}
          </div>

          {/* Leaderboard display */}
          {result?.leaderboard && (
            <div className="pt-2">
              <Leaderboard entries={result.leaderboard} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default TriviaGame;
