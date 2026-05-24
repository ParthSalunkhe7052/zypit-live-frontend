'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { ProfileResponse } from '@/lib/types';
import { Loader2, User, Radio, Star, ChevronLeft } from 'lucide-react';

interface PublicProfileProps {
  params: Promise<{ username: string }>;
}

export default function PublicProfilePage({ params }: PublicProfileProps) {
  const resolvedParams = use(params);
  const username = resolvedParams.username;

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        const response = await api.get(`/users/${username}`);
        setProfile(response.data);
      } catch (err: any) {
        console.error('Failed to fetch public profile:', err);
        setError(err.response?.data?.error || 'Profile not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchPublicProfile();
  }, [username]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-text-primary">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
          <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
            {error || 'User profile not found.'}
          </div>
          <div>
            <Link
              href="/browse"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-amber hover:underline transition"
            >
              <ChevronLeft size={14} />
              <span>Back to Browse</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-text-primary">
      {/* Sticky Navbar */}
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
          <Link
            href="/browse"
            className="text-xs font-bold text-text-muted hover:text-white transition uppercase tracking-wider"
          >
            Browse
          </Link>
        </div>
      </header>

      {/* Main card viewport */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-16 flex items-center justify-center">
        <div className="w-full bg-zinc-900/40 border border-zinc-900 rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden backdrop-blur-sm">
          {/* Subtle decoration glows */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-amber/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* Avatar image / initials placeholder */}
            <div className="relative">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  className="h-24 w-24 rounded-2xl object-cover border border-zinc-800 shadow-md bg-zinc-950"
                />
              ) : (
                <div className="h-24 w-24 rounded-2xl bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-650 shadow-md">
                  <User size={40} />
                </div>
              )}
              {profile.is_creator && (
                <span className="absolute -bottom-2 -right-2 p-1.5 rounded-lg bg-brand-amber text-black shadow-md">
                  <Radio size={12} className="animate-pulse" />
                </span>
              )}
            </div>

            {/* Name/Username */}
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
                  {profile.display_name || profile.username}
                </h1>
                {profile.is_creator && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-brand-amber/10 border border-brand-amber/20 text-[9px] text-brand-amber font-extrabold uppercase tracking-wide">
                    <Star size={8} className="fill-brand-amber" />
                    <span>Creator</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-text-muted font-bold tracking-wide">
                @{profile.username}
              </p>
            </div>
          </div>

          {/* Biography */}
          <div className="border-t border-zinc-900 pt-6 space-y-2">
            <h3 className="text-[10px] uppercase font-bold text-text-muted tracking-wider">
              Biography
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {profile.bio || 'This user has not written a biography yet.'}
            </p>
          </div>

          {/* Links/Actions */}
          <div className="flex justify-end pt-2">
            <Link
              href="/browse"
              className="text-xs font-semibold text-brand-amber hover:underline flex items-center gap-1 transition"
            >
              <span>Explore Active Streams</span>
              <ChevronLeft size={14} className="rotate-180" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
