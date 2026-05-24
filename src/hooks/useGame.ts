import { useState, useEffect, useCallback } from 'react';
import { WSEvent } from '@/lib/types';

export interface CurrentGame {
  type: 'poll' | 'trivia' | 'vvc';
  question: string;
  options: string[];
  duration: number;
}

export const useGame = (
  lastMessage: WSEvent | null,
  sendMessage: (type: string, payload: any) => boolean
) => {
  const [currentGame, setCurrentGame] = useState<CurrentGame | null>(null);
  const [tallies, setTallies] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [result, setResult] = useState<any>(null);
  const [hasVoted, setHasVoted] = useState<boolean>(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [showResultsScreen, setShowResultsScreen] = useState<boolean>(false);

  useEffect(() => {
    if (!lastMessage) return;

    const { type, payload } = lastMessage;

    if (type === 'game.started') {
      setCurrentGame({
        type: payload.type,
        question: payload.question,
        options: payload.options || [],
        duration: payload.duration || 30,
      });
      setTallies({});
      setSecondsLeft(payload.duration || 30);
      setResult(null);
      setHasVoted(false);
      setSelectedOptionIndex(null);
      setShowResultsScreen(false);
    } else if (type === 'game.tick') {
      setSecondsLeft(payload.seconds_left);
      if (payload.tallies) {
        setTallies(payload.tallies);
      }
    } else if (type === 'game.result') {
      setResult(payload);
      setShowResultsScreen(true);
      
      // Auto-hide result panel after 5 seconds
      const timer = setTimeout(() => {
        setShowResultsScreen(false);
        setCurrentGame(null);
        setResult(null);
        setHasVoted(false);
        setSelectedOptionIndex(null);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [lastMessage]);

  const sendVote = useCallback((optionIndex: number) => {
    if (!currentGame || hasVoted) return;

    // Optimistic UI updates
    setHasVoted(true);
    setSelectedOptionIndex(optionIndex);

    let eventName = '';
    let payloadKey = '';

    if (currentGame.type === 'poll') {
      eventName = 'game.poll.vote';
      payloadKey = 'option_index';
    } else if (currentGame.type === 'trivia') {
      eventName = 'game.trivia.answer';
      payloadKey = 'option_index';
    } else if (currentGame.type === 'vvc') {
      eventName = 'game.vvc.answer';
      payloadKey = 'option_index';
    }

    if (eventName) {
      sendMessage(eventName, { [payloadKey]: optionIndex });
    }
  }, [currentGame, hasVoted, sendMessage]);

  return {
    currentGame,
    tallies,
    secondsLeft,
    result,
    hasVoted,
    selectedOptionIndex,
    showResultsScreen,
    sendVote,
  };
};
