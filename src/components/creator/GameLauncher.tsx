'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Play, AlertCircle } from 'lucide-react';

interface GameLauncherProps {
  onStartGame: (type: 'poll' | 'trivia' | 'vvc', config: any) => void;
  disabled?: boolean;
}

export const GameLauncher: React.FC<GameLauncherProps> = ({ onStartGame, disabled }) => {
  const [gameType, setGameType] = useState<'poll' | 'trivia' | 'vvc'>('poll');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [duration, setDuration] = useState<number>(30);
  
  // Selection indices (for Trivia / VVC)
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number>(0);
  const [creatorAnswerIndex, setCreatorAnswerIndex] = useState<number>(0);

  const handleAddOption = () => {
    const maxOptions = gameType === 'vvc' ? 4 : 6;
    if (options.length < maxOptions) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const updated = options.filter((_, i) => i !== index);
      setOptions(updated);
      // Bound check answers index
      if (correctAnswerIndex >= updated.length) setCorrectAnswerIndex(0);
      if (creatorAnswerIndex >= updated.length) setCreatorAnswerIndex(0);
    }
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index] = val;
    setOptions(updated);
  };

  const validate = () => {
    if (!question.trim()) return 'Question prompt is required.';
    if (options.some((opt) => !opt.trim())) return 'All option text fields must be filled.';
    
    // Check durations
    const minDur = gameType === 'vvc' ? 5 : 10;
    const maxDur = gameType === 'vvc' ? 60 : 120;
    if (duration < minDur || duration > maxDur) {
      return `Duration must be between ${minDur}s and ${maxDur}s.`;
    }

    return null;
  };

  const handleLaunch = () => {
    const validationError = validate();
    if (validationError) {
      alert(validationError);
      return;
    }

    const cleanedOptions = options.map((opt) => opt.trim());
    const config: any = {
      question: question.trim(),
      options: cleanedOptions,
      duration,
    };

    if (gameType === 'trivia') {
      config.correct_answer_index = correctAnswerIndex;
      config.correct_answer = cleanedOptions[correctAnswerIndex];
    } else if (gameType === 'vvc') {
      config.creator_answer_index = creatorAnswerIndex;
      config.creator_answer = cleanedOptions[creatorAnswerIndex];
    }

    onStartGame(gameType, config);
    
    // Reset launcher fields
    setQuestion('');
    setOptions(['', '']);
    setCorrectAnswerIndex(0);
    setCreatorAnswerIndex(0);
  };

  const maxOptions = gameType === 'vvc' ? 4 : 6;

  return (
    <div className="p-4 rounded-xl border border-zinc-900 bg-zinc-950 text-text-primary space-y-4 shadow-xl">
      {/* Game Type Tabs */}
      <div className="flex border-b border-zinc-900 pb-1">
        {(['poll', 'trivia', 'vvc'] as const).map((type) => (
          <button
            key={type}
            onClick={() => {
              setGameType(type);
              // Constrain option length
              if (type === 'vvc' && options.length > 4) {
                setOptions(options.slice(0, 4));
              }
            }}
            disabled={disabled}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider transition select-none cursor-pointer border-b-2 ${
              gameType === type
                ? 'border-brand-amber text-brand-amber font-extrabold'
                : 'border-transparent text-text-muted hover:text-zinc-200'
            }`}
          >
            {type === 'vvc' ? 'VVC (Viewer vs Creator)' : type}
          </button>
        ))}
      </div>

      <div className="space-y-3.5">
        {/* Question Input */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-text-muted mb-1.5 tracking-wider">
            Question / Prompt
          </label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. Which framework is the best?"
            disabled={disabled}
            className="w-full px-3 py-2 border border-zinc-900 rounded-lg bg-zinc-900/50 text-xs text-text-primary placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-brand-amber"
          />
        </div>

        {/* Options List */}
        <div className="space-y-2">
          <label className="block text-[10px] uppercase font-bold text-text-muted tracking-wider flex justify-between">
            <span>Options ({options.length}/{maxOptions})</span>
            {options.length < maxOptions && (
              <button
                type="button"
                onClick={handleAddOption}
                disabled={disabled}
                className="text-brand-amber hover:text-brand-amber-hover flex items-center gap-0.5 text-[9px] font-black uppercase cursor-pointer"
              >
                <Plus size={10} /> Add Option
              </button>
            )}
          </label>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-[10px] text-zinc-650 font-mono font-bold w-4">
                  {String.fromCharCode(65 + i)}
                </span>
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => handleOptionChange(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  disabled={disabled}
                  className="flex-1 px-3 py-1.5 border border-zinc-900 rounded-lg bg-zinc-900/50 text-xs text-text-primary placeholder-zinc-700 focus:outline-none focus:ring-1 focus:ring-brand-amber"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(i)}
                    disabled={disabled}
                    className="text-zinc-600 hover:text-red-400 p-1.5 transition cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Answers Selection & Settings */}
        <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-zinc-900">
          {/* Answer dropdown binds for Trivia/VVC */}
          {gameType === 'trivia' && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-text-muted mb-1 tracking-wider">
                Correct Answer
              </label>
              <select
                value={correctAnswerIndex}
                onChange={(e) => setCorrectAnswerIndex(parseInt(e.target.value))}
                disabled={disabled}
                className="w-full px-2 py-1.5 border border-zinc-900 rounded-lg bg-zinc-900/50 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-amber"
              >
                {options.map((_, i) => (
                  <option key={i} value={i} className="bg-zinc-950 text-text-primary">
                    Option {String.fromCharCode(65 + i)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {gameType === 'vvc' && (
            <div>
              <label className="block text-[10px] uppercase font-bold text-text-muted mb-1 tracking-wider">
                Creator's choice
              </label>
              <select
                value={creatorAnswerIndex}
                onChange={(e) => setCreatorAnswerIndex(parseInt(e.target.value))}
                disabled={disabled}
                className="w-full px-2 py-1.5 border border-zinc-900 rounded-lg bg-zinc-900/50 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-amber"
              >
                {options.map((_, i) => (
                  <option key={i} value={i} className="bg-zinc-950 text-text-primary">
                    Option {String.fromCharCode(65 + i)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Duration Selector */}
          <div className={gameType === 'poll' ? 'col-span-2' : ''}>
            <label className="block text-[10px] uppercase font-bold text-text-muted mb-1 tracking-wider">
              Duration
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                placeholder="30"
                min={gameType === 'vvc' ? 5 : 10}
                max={gameType === 'vvc' ? 60 : 120}
                disabled={disabled}
                className="w-full px-3 py-1.5 border border-zinc-900 rounded-lg bg-zinc-900/50 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-amber"
              />
              <span className="text-xs text-text-muted font-bold font-mono">sec</span>
            </div>
          </div>
        </div>

        {/* Launch Button */}
        <button
          type="button"
          onClick={handleLaunch}
          disabled={disabled}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-transparent rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
        >
          <Play size={12} className="fill-black" />
          <span>Launch Game</span>
        </button>
      </div>
    </div>
  );
};
export default GameLauncher;
