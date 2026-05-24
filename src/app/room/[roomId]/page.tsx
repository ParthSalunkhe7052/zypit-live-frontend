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
import { TipJar } from '@/components/room/TipJar';
import { TipAnimation } from '@/components/room/TipAnimation';
import { PollGame } from '@/components/games/PollGame';
import { TriviaGame } from '@/components/games/TriviaGame';
import { VvcGame } from '@/components/games/VvcGame';
import { GameResults } from '@/components/games/GameResults';

// Icons
import { Tv, Radio, ArrowLeft, Loader2, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

interface RoomPageProps {
  params: Promise<{ roomId: string }>;
}

export default function RoomPage({ params }: RoomPageProps) {
  const resolvedParams = use(params);
  const roomId = resolvedParams.roomId;

  const { isLoggedIn, user } = useAuth();
  const router = useRouter();

  // 1. Fetch token for WS auth if logged in
  const [token, setToken] = useState<string | null>(null);
  const [roomDetails, setRoomDetails] = useState<any>(null);
  const [detailsLoading, setDetailsLoading] = useState(true);
  const [detailsError, setDetailsError] = useState<string | null>(null);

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

  // 2. Instantiate WebSocket connection
  const { connectionStatus, lastMessage, sendMessage } = useWebSocket(roomId, token);

  // 3. Connect room state, chat message queues, and active game engines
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

  // If creator, redirect to their control dashboard panel
  useEffect(() => {
    if (isCreator && roomDetails && roomDetails.status !== 'ended') {
      router.push(`/room/${roomId}/live`);
    }
  }, [isCreator, roomDetails, roomId, router]);

  if (detailsLoading) {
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
          {detailsError || 'This stream room is not available.'}
        </div>
        <Link href="/browse" className="text-xs text-brand-amber hover:underline inline-flex items-center gap-1 justify-center">
          <ArrowLeft size={12} /> Back to Browse
        </Link>
      </div>
    );
  }

  // Room Ended View
  if (roomDetails.status === 'ended' || wsRoomStatus === 'ended') {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 px-4 bg-zinc-950 text-text-primary text-center space-y-4">
        <div className="mx-auto h-16 w-16 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-500">
          <Radio size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Stream Finished</h2>
        <p className="text-xs text-text-muted max-w-sm mx-auto">
          The creator ended this stream room. Check browse for other active streams.
        </p>
        <div className="pt-2">
          <Link href="/browse" className="px-5 py-2.5 rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition">
            Browse Live Rooms
          </Link>
        </div>
      </div>
    );
  }

  const roomTitle = roomDetails.title || 'Live Stream';
  const streamerName = roomDetails.creator_username || 'Creator';

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-text-primary overflow-hidden">
      {/* WS Reconnecting Overlay Banner */}
      {connectionStatus === 'reconnecting' && (
        <div className="bg-brand-amber/15 border-b border-brand-amber/20 text-brand-amber text-xs py-2 text-center font-bold flex items-center justify-center gap-2 select-none animate-pulse">
          <RefreshCw size={12} className="animate-spin" />
          <span>Reconnecting to chat and games...</span>
        </div>
      )}

      {/* Main Grid Viewport */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 overflow-hidden">
        {/* Left Side: Video feeds & Interactive Games (3 columns on desktop) */}
        <div className="lg:col-span-3 flex flex-col p-4 space-y-4 overflow-y-auto">
          {/* Back Nav Link */}
          <div className="flex items-center justify-between">
            <Link
              href="/browse"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-text-muted hover:text-white transition uppercase tracking-wider"
            >
              <ArrowLeft size={14} />
              <span>Back to Browse</span>
            </Link>
          </div>

          {/* Video Player Box wrapper */}
          <div className="relative aspect-video w-full rounded-2xl bg-black border border-white/5 overflow-hidden flex items-center justify-center shadow-2xl">
            {/* Twitch style Alert Notification Banners */}
            <TipAnimation lastMessage={lastMessage} />

            {/* Badges Overlays (Top Left) */}
            <div className="absolute top-4 left-4 flex gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 font-extrabold text-xs uppercase tracking-wider text-white shadow-lg shadow-red-950/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                <span>LIVE</span>
              </div>
              <PresenceCount count={viewerCount} />
            </div>

            {/* Support Trigger Overlay (Top Right) */}
            {isLoggedIn && user?.id !== roomDetails.creator_id && (
              <div className="absolute top-4 right-4 z-20">
                <TipJar roomId={roomId} />
              </div>
            )}

            {/* Streaming illustration feed placeholder */}
            <div className="text-center space-y-2">
              <Tv className="h-16 w-16 text-zinc-900 mx-auto animate-pulse" />
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold text-zinc-650 uppercase tracking-widest">
                  Live Feed Buffer
                </h3>
                <p className="text-[10px] text-zinc-700">
                  Waiting for creator's video feed signal...
                </p>
              </div>
            </div>
          </div>

          {/* Stream Metadata Card */}
          <div className="p-4 border border-zinc-900 bg-zinc-900/10 rounded-2xl flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white line-clamp-1">{roomTitle}</h2>
              <p className="text-[10px] text-text-muted font-bold tracking-wide mt-0.5">
                Streamed by{' '}
                <Link
                  href={`/profile/${streamerName}`}
                  className="text-brand-amber hover:underline font-extrabold"
                >
                  @{streamerName}
                </Link>
              </p>
            </div>
          </div>

          {/* Bottom section: Interactive game cards (triggered on game.started) */}
          <div className="flex-1 flex flex-col justify-center">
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

            {/* Results overlay display */}
            {showResultsScreen && result && currentGame && (
              <div className="animate-in zoom-in-95 duration-200">
                <GameResults gameType={currentGame.type} result={result} />
              </div>
            )}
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
