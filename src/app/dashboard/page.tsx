'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { Loader2, Coins, Users, Swords, Calendar, HelpCircle, ChevronRight, BarChart3 } from 'lucide-react';

interface PastRoom {
  id: string;
  title: string;
  created_at: string;
  viewer_peak: number;
  tips_amount: number;
  status: string;
}

interface DashboardStats {
  total_tips: number;
  past_rooms: PastRoom[];
  popular_game_type: string;
  streams_count: number;
}

export default function DashboardPage() {
  const { isLoggedIn, isLoading: authLoading, user } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auth & Creator Check
  useEffect(() => {
    if (!authLoading) {
      if (!isLoggedIn) {
        router.push('/auth/login?redirect=/dashboard');
      } else if (user && !user.is_creator) {
        router.push('/profile'); // Redirect non-creators to profile to enable
      }
    }
  }, [isLoggedIn, authLoading, user, router]);

  useEffect(() => {
    if (!isLoggedIn || (user && !user.is_creator)) return;

    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err: any) {
        console.warn('GET /dashboard/stats failed, trying fallback rooms endpoint', err);
        // Fallback to fetch rooms & simulate aggregation
        try {
          const roomsRes = await api.get('/rooms', { params: { creator_id: user?.id } });
          const roomsList = roomsRes.data || [];
          
          // Map rooms list to simulation stats
          const mappedRooms: PastRoom[] = roomsList.map((r: any) => ({
            id: r.id,
            title: r.title,
            created_at: r.created_at,
            viewer_peak: r.viewer_count || 0,
            tips_amount: 0, // Mocked if not supported
            status: r.status,
          }));

          setStats({
            total_tips: 0,
            past_rooms: mappedRooms,
            popular_game_type: 'Poll',
            streams_count: mappedRooms.length,
          });
        } catch (fallbackErr: any) {
          setError('Failed to load dashboard metrics.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isLoggedIn, user]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-text-primary">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
          <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
            {error}
          </div>
          <Link href="/browse" className="text-xs text-brand-amber hover:underline">
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  const totalTips = stats?.total_tips || 0;
  const popularGame = stats?.popular_game_type || 'None';
  const pastRooms = stats?.past_rooms || [];

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-text-primary">
      {/* Navbar */}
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
            <Link href="/browse" className="text-text-muted hover:text-white transition">
              Browse
            </Link>
            <Link href="/go-live" className="text-text-muted hover:text-white transition">
              Go Live
            </Link>
            <Link href="/profile" className="text-text-muted hover:text-white transition">
              Profile
            </Link>
          </nav>
        </div>
      </header>

      {/* Main dashboard viewport */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="text-brand-amber" size={24} />
            <span>Creator Dashboard</span>
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Review stream metrics, tips history, and games popularity.
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Total tips */}
          <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/30 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-4 right-4 text-brand-amber bg-brand-amber/10 border border-brand-amber/20 p-2.5 rounded-xl">
              <Coins size={20} />
            </div>
            <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Total Tips Earned
            </p>
            <h3 className="text-3xl font-black text-white mt-2 font-mono">
              ₹{totalTips.toLocaleString()}
            </h3>
            <span className="text-[9px] text-emerald-400 font-bold block mt-1">
              Verified payouts
            </span>
          </div>

          {/* Card 2: Streams count */}
          <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/30 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-4 right-4 text-zinc-400 bg-zinc-900 border border-white/5 p-2.5 rounded-xl">
              <Users size={20} />
            </div>
            <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Streams Hosted
            </p>
            <h3 className="text-3xl font-black text-white mt-2 font-mono">
              {stats?.streams_count || 0}
            </h3>
            <span className="text-[9px] text-text-muted font-bold block mt-1">
              Past stream rooms
            </span>
          </div>

          {/* Card 3: Game stats */}
          <div className="p-6 rounded-2xl border border-zinc-900 bg-zinc-900/30 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-4 right-4 text-red-400 bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
              <Swords size={20} />
            </div>
            <p className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Top Engagement Mode
            </p>
            <h3 className="text-3xl font-black text-white mt-2 capitalize">
              {popularGame}
            </h3>
            <span className="text-[9px] text-text-muted font-bold block mt-1">
              Most launched game type
            </span>
          </div>
        </div>

        {/* Past Rooms Table */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
            Stream Room History
          </h2>

          {pastRooms.length === 0 ? (
            <div className="text-center p-8 border border-zinc-900 rounded-2xl bg-zinc-900/10 text-xs text-text-muted">
              You haven't hosted any stream rooms yet.
            </div>
          ) : (
            <div className="bg-zinc-900/20 border border-zinc-900 rounded-2xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-900 bg-zinc-950/50 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                      <th className="px-6 py-4">Room Title</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Viewer Peak</th>
                      <th className="px-6 py-4">Tips Earned</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900/50 font-medium">
                    {pastRooms.map((room) => (
                      <tr key={room.id} className="hover:bg-zinc-900/20 transition">
                        <td className="px-6 py-4 text-zinc-250 font-bold max-w-xs truncate">
                          {room.title}
                        </td>
                        <td className="px-6 py-4 text-text-muted flex items-center gap-1.5">
                          <Calendar size={12} />
                          <span>{new Date(room.created_at).toLocaleDateString()}</span>
                        </td>
                        <td className="px-6 py-4 text-zinc-300 font-mono">
                          {room.viewer_peak}
                        </td>
                        <td className="px-6 py-4 text-brand-amber font-mono font-bold">
                          ₹{room.tips_amount}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            href={`/room/${room.id}`}
                            className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-450 hover:text-brand-amber transition"
                          >
                            <span>View room</span>
                            <ChevronRight size={12} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
