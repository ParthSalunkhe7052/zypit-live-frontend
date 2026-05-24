'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { RoomResponse } from '@/lib/types';
import { Users, Tv, RefreshCw, Loader2, Sparkles } from 'lucide-react';

export default function BrowsePage() {
  const { isLoggedIn, user } = useAuth();
  const [rooms, setRooms] = useState<RoomResponse[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRooms = async (pageNum: number, append = false) => {
    try {
      const response = await api.get('/rooms', {
        params: {
          page: pageNum,
          limit: 20,
        },
      });

      const fetchedRooms = response.data || [];
      
      if (append) {
        setRooms((prev) => {
          // Prevent duplicates by mapping keys
          const existingIds = new Set(prev.map((r) => r.id));
          const uniqueNew = fetchedRooms.filter((r: RoomResponse) => !existingIds.has(r.id));
          return [...prev, ...uniqueNew];
        });
      } else {
        setRooms(fetchedRooms);
      }

      // If fetched count is less than limit, we reached the end of list
      if (fetchedRooms.length < 20) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  // Poll for rooms every 15 seconds
  useEffect(() => {
    fetchRooms(1, false);

    const interval = setInterval(() => {
      setRefreshing(true);
      fetchRooms(1, false);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    fetchRooms(nextPage, true);
  };

  const handleManualRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchRooms(1, false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-text-primary">
      {/* Navbar header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-zinc-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-brand-amber flex items-center justify-center text-black font-black text-base select-none">
              Z
            </span>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-brand-amber to-amber-500 bg-clip-text text-transparent">
              Zypit Live
            </span>
          </Link>

          <nav className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
            {isLoggedIn ? (
              <>
                {user?.is_creator && (
                  <Link href="/dashboard" className="text-text-muted hover:text-white transition">
                    Dashboard
                  </Link>
                )}
                <Link href="/profile" className="text-text-muted hover:text-white transition">
                  Profile
                </Link>
              </>
            ) : (
              <Link href="/auth/login" className="text-text-muted hover:text-white transition">
                Login
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Browse viewport */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Header Toolbar */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Live Streams
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Interactive rooms hosted by creators worldwide.
            </p>
          </div>

          <button
            onClick={handleManualRefresh}
            disabled={loading || refreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-zinc-800 rounded-lg text-xs font-semibold text-text-muted hover:text-text-primary bg-zinc-900/30 transition disabled:opacity-40 select-none cursor-pointer"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin text-brand-amber' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[40vh]">
            <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center p-8 border border-zinc-900/50 rounded-2xl bg-zinc-900/10">
            <Tv className="text-zinc-800 h-12 w-12 mb-3" />
            <h3 className="text-sm font-bold text-zinc-350">No Live Streams</h3>
            <p className="text-xs text-text-muted max-w-xs mx-auto mt-1">
              There are currently no active streams. If you are a creator, start one now!
            </p>
            {user?.is_creator && (
              <Link
                href="/go-live"
                className="mt-4 px-4 py-2 border border-transparent rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition select-none"
              >
                Go Live
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {rooms.map((room) => (
                <Link
                  key={room.id}
                  href={`/room/${room.id}`}
                  className="group block bg-zinc-900/35 border border-zinc-900/80 hover:border-zinc-850 hover:bg-zinc-900/70 rounded-2xl p-3 shadow-md transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.02)]"
                >
                  {/* Thumbnail / Image Simulation */}
                  <div className="relative aspect-video w-full rounded-xl bg-zinc-950 border border-white/5 overflow-hidden flex items-center justify-center mb-3">
                    <Tv className="text-zinc-800 h-10 w-10 group-hover:scale-105 transition duration-300" />
                    
                    {/* Floating Badges */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600 font-extrabold text-[9px] uppercase tracking-wider text-white shadow-md">
                      <span className="relative flex h-1 w-1">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1 w-1 bg-white"></span>
                      </span>
                      <span>{room.status}</span>
                    </div>

                    <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 border border-white/5 font-mono text-[9px] font-bold text-zinc-300">
                      <Users size={10} />
                      <span>{room.viewer_count || 0}</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-zinc-200 line-clamp-1 group-hover:text-brand-amber transition">
                      {room.title}
                    </h3>
                    <p className="text-[10px] text-text-muted font-semibold">
                      @{room.creator_username}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="flex items-center gap-2 px-6 py-2.5 border border-zinc-800 rounded-lg text-xs font-bold text-text-primary bg-zinc-900 hover:bg-zinc-800 transition disabled:opacity-40 cursor-pointer select-none"
                >
                  {loadingMore ? (
                    <Loader2 className="animate-spin h-3.5 w-3.5" />
                  ) : (
                    <span>Load More Streams</span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
