'use client';

import React, { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useRoom } from '@/hooks/useRoom';
import { useChat } from '@/hooks/useChat';
import { useGame } from '@/hooks/useGame';
import { api } from '@/lib/api';

// Components
import { ChatPanel } from '@/components/room/ChatPanel';
import { PresenceCount } from '@/components/room/PresenceCount';
import { GameLauncher } from '@/components/creator/GameLauncher';
import { RoomControls } from '@/components/creator/RoomControls';
import { PollGame } from '@/components/games/PollGame';
import { TriviaGame } from '@/components/games/TriviaGame';
import { VvcGame } from '@/components/games/VvcGame';
import { GameResults } from '@/components/games/GameResults';
import { TipAnimation } from '@/components/room/TipAnimation';

// Icons
import { Tv, Radio, ArrowLeft, Loader2, RefreshCw, AlertTriangle, ShieldCheck, Settings } from 'lucide-react';

interface CreatorRoomPageProps {
  params: Promise<{ roomId: string }>;
}

export default function CreatorRoomPage({ params }: CreatorRoomPageProps) {
  const resolvedParams = use(params);
  const roomId = resolvedParams.roomId;

  const { isLoggedIn, user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [token, setToken] = useState<string | null>(null);
  const [roomDetails, setRoomDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  // Sync token and room details
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setToken(localStorage.getItem('access_token'));
    }

    const fetchRoomDetails = async () => {
      try {
        const response = await api.get(`/rooms/${roomId}`);
        setRoomDetails(response.data);
      } catch (err: any) {
        console.error('Failed to load room details:', err);
        setDetailsError(err.response?.data?.error || 'Room not found or offline.');
      } finally {
        setDetailsLoading(false);
      }
    };

    fetchRoomDetails();
  }, [roomId]);

  // Instantiate WS Connection
  const { connectionStatus, lastMessage, sendMessage } = useWebSocket(roomId, token);

  // Get Room and Game state
  const { status: wsRoomStatus, viewerCount, isCreator } = useRoom(lastMessage, user?.id);
  const { messages, sendChat } = useChat(lastMessage, sendMessage);
  const {
    currentGame,
    tallies,
    secondsLeft,
    result,
    hasVoted,
    selectedOptionIndex,
    showResultsScreen,
    sendVote,
  } = useGame(lastMessage, sendMessage);

  // Guard: if loaded and they are NOT the creator, redirect them to the viewer page
  useEffect(() => {
    if (!detailsLoading && !authLoading) {
      // Check both details from API and WS status
      if (roomDetails && user && roomDetails.creator_id !== user.id) {
        router.push(`/room/${roomId}`);
      }
    }
  }, [roomDetails, user, detailsLoading, authLoading, roomId, router]);

  const handleStartGame = (type: 'poll' | 'trivia' | 'vvc', config: any) => {
    sendMessage('game.start', {
      type,
      ...config,
    });
  };

  const handleEndGame = () => {
    sendMessage('game.end', {});
  };

  const handleEndStream = async () => {
    // Call PATCH /rooms/{roomId}/end
    await api.patch(`/rooms/${roomId}/end`);
    router.push('/dashboard');
  };

  if (authLoading || detailsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
      </div>
    );
  }

  if (detailsError || !roomDetails) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 px-4 bg-zinc-950 text-text-primary text-center space-y-4">
        <div className="mx-auto h-16 w-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center text-red-500">
          <AlertTriangle size={32} />
        </div>
        <div className="p-3 max-w-sm mx-auto bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
          {detailsError || 'Could not initialize creator workspace.'}
        </div>
        <Link href="/dashboard" className="text-xs text-brand-amber hover:underline inline-flex items-center gap-1 justify-center">
          <ArrowLeft size={12} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const roomTitle = roomDetails.title || 'Live Stream';

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-text-primary overflow-hidden">
      {/* WS State Banner */}
      {connectionStatus === 'reconnecting' && (
        <div className="bg-brand-amber/15 border-b border-brand-amber/20 text-brand-amber text-xs py-2 text-center font-bold flex items-center justify-center gap-2 select-none animate-pulse">
          <RefreshCw size={12} className="animate-spin" />
          <span>Reconnecting to room controls...</span>
        </div>
      )}

      {/* Main Grid Viewport */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 overflow-hidden">
        {/* Left Side: Video, launcher settings & active games */}
        <div className="lg:col-span-3 flex flex-col p-4 space-y-4 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted hover:text-white transition uppercase tracking-wider"
            >
              <ArrowLeft size={14} />
              <span>Back to Dashboard</span>
            </Link>

            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full select-none">
              <ShieldCheck size={10} />
              <span>Creator View</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Aspect Ratio Video Feed container */}
            <div className="md:col-span-8 relative aspect-video rounded-2xl bg-black border border-white/5 overflow-hidden flex items-center justify-center shadow-2xl">
              <TipAnimation lastMessage={lastMessage} />

              <div className="absolute top-4 left-4 flex gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 font-extrabold text-xs uppercase tracking-wider text-white shadow-lg">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <span>LIVE</span>
                </div>
                <PresenceCount count={viewerCount} />
              </div>

              <div className="text-center space-y-2">
                <Tv className="h-16 w-16 text-zinc-900 mx-auto animate-pulse" />
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold text-zinc-650 uppercase tracking-widest">
                    Creator Monitor
                  </h3>
                  <p className="text-[10px] text-zinc-700">
                    Monitor your stream feed output in real-time.
                  </p>
                </div>
              </div>
            </div>

            {/* Launcher controls (End Stream, End Game) */}
            <div className="md:col-span-4 flex flex-col justify-between gap-4">
              <RoomControls
                isGameRunning={!!currentGame}
                onEndGame={handleEndGame}
                onEndStream={handleEndStream}
              />
              
              <div className="p-4 border border-zinc-900 bg-zinc-900/10 rounded-2xl">
                <h3 className="text-xs font-bold text-zinc-200 line-clamp-1">{roomTitle}</h3>
                <p className="text-[10px] text-text-muted mt-1 font-semibold">
                  Click 'Launch Game' below to start interactive engagement events.
                </p>
              </div>
            </div>
          </div>

          {/* Setup / Configuration Form Panel */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
            <div className="md:col-span-6">
              <GameLauncher onStartGame={handleStartGame} disabled={!!currentGame} />
            </div>

            {/* Active game display preview */}
            <div className="md:col-span-6 flex flex-col justify-center">
              {currentGame && !showResultsScreen && (
                <div className="animate-in slide-in-from-bottom-4 duration-350 ease-out">
                  {currentGame.type === 'poll' && (
                    <PollGame
                      question={currentGame.question}
                      options={currentGame.options}
                      tallies={tallies}
                      secondsLeft={secondsLeft}
                      hasVoted={hasVoted}
                      selectedOptionIndex={selectedOptionIndex}
                      onVote={sendVote}
                    />
                  )}

                  {currentGame.type === 'trivia' && (
                    <TriviaGame
                      question={currentGame.question}
                      options={currentGame.options}
                      secondsLeft={secondsLeft}
                      hasVoted={hasVoted}
                      selectedOptionIndex={selectedOptionIndex}
                      onVote={sendVote}
                      result={result}
                    />
                  )}

                  {currentGame.type === 'vvc' && (
                    <VvcGame
                      question={currentGame.question}
                      options={currentGame.options}
                      tallies={tallies}
                      secondsLeft={secondsLeft}
                      hasVoted={hasVoted}
                      selectedOptionIndex={selectedOptionIndex}
                      onVote={sendVote}
                      result={result}
                    />
                  )}
                </div>
              )}

              {showResultsScreen && result && currentGame && (
                <div className="animate-in zoom-in-95 duration-200">
                  <GameResults gameType={currentGame.type} result={result} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Chat Panel */}
        <div className="h-full">
          <ChatPanel
            messages={messages}
            onSendMessage={sendChat}
            isLoggedIn={isLoggedIn}
          />
        </div>
      </div>
    </div>
  );
}
