'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { PartyPopper } from 'lucide-react';

export default function VerifiedPage() {
  const { login, user } = useAuth();
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    // Check if tokens are in the hash or query string
    const hash = window.location.hash;
    const searchParams = new URLSearchParams(window.location.search);
    
    let accessToken: string | null = null;
    let refreshToken: string | null = null;

    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      accessToken = params.get('access_token');
      refreshToken = params.get('refresh_token');
    }

    if (!accessToken) {
      accessToken = searchParams.get('access_token');
    }
    if (!refreshToken) {
      refreshToken = searchParams.get('refresh_token');
    }

    if (accessToken && refreshToken) {
      login(accessToken, refreshToken);
      // Attempt to get username from token metadata
      try {
        const payload = JSON.parse(window.atob(accessToken.split('.')[1]));
        const metaUsername = payload.user_metadata?.username || payload.username;
        if (metaUsername) {
          setUsername(metaUsername);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [login]);

  // Fallback to currently logged in username if synced
  const displayName = username || user?.username || 'Streamer';

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-950 text-text-primary">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-6">
        <div className="mx-auto h-20 w-20 bg-brand-amber/10 border border-brand-amber/20 rounded-full flex items-center justify-center text-brand-amber animate-pulse">
          <PartyPopper size={40} />
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Your email is verified!
          </h2>
          <p className="text-text-muted">
            Welcome to Zypit Live, <span className="text-white font-semibold">{displayName}</span>.
          </p>
        </div>

        <div className="max-w-xs mx-auto pt-4">
          <Link
            href="/browse"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition select-none cursor-pointer"
          >
            Start Exploring
          </Link>
        </div>
      </div>
    </div>
  );
}
