'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Loader2, Radio, AlertTriangle } from 'lucide-react';

export default function GoLivePage() {
  const { isLoggedIn, isLoading: authLoading, user } = useAuth();
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Authenticate user check
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/auth/login?redirect=/go-live');
    }
  }, [isLoggedIn, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isPending) return;

    setIsPending(true);
    setError(null);

    try {
      // 1. POST /rooms to create room entity
      const response = await api.post('/rooms', {
        title: title.trim(),
      });

      const { id } = response.data;

      // 2. PATCH /rooms/{id}/start to start stream room
      await api.patch(`/rooms/${id}/start`);

      // 3. Redirect to creator control panel
      router.push(`/room/${id}/live`);
    } catch (err: any) {
      console.error('Failed to start stream:', err);
      setError(err.response?.data?.error || 'Failed to start stream. Please try again.');
      setIsPending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
      </div>
    );
  }

  // Not creator case
  if (isLoggedIn && user && !user.is_creator) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-text-primary">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-6">
          <div className="mx-auto h-16 w-16 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center text-brand-amber">
            <AlertTriangle size={32} />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight">Creator Mode Required</h2>
            <p className="text-xs text-text-muted max-w-sm mx-auto">
              You must enable Creator privileges in your profile before you can host live stream rooms.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-xs mx-auto">
            <Link
              href="/profile"
              className="flex-1 text-center py-2.5 px-4 border border-transparent rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition select-none cursor-pointer"
            >
              Go to Profile Settings
            </Link>
            <Link
              href="/browse"
              className="flex-1 text-center py-2.5 px-4 border border-zinc-800 rounded-lg text-xs font-bold text-zinc-300 hover:bg-zinc-900 transition select-none"
            >
              Browse Rooms
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-950 text-text-primary">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight">
          Launch a <span className="text-brand-amber bg-gradient-to-r from-brand-amber to-amber-500 bg-clip-text text-transparent">Live Room</span>
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          Give your room a title and start interacting with your audience.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900/50 py-8 px-4 border border-zinc-900 shadow-xl rounded-2xl sm:px-10 backdrop-blur-sm">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-text-muted">
                Room Title
              </label>
              <div className="mt-1">
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={80}
                  className="appearance-none block w-full px-3 py-2.5 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary placeholder-zinc-650 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber sm:text-sm transition"
                  placeholder="e.g. Speedrun Q&A! | Viewer vs Creator Games"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isPending || !title.trim()}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-amber transition disabled:opacity-50 select-none cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  <>
                    <Radio size={16} className="animate-pulse text-black" />
                    <span>Start Live Stream</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
