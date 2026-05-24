'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Loader2, User, Camera, ShieldCheck, KeyRound } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { isLoggedIn, isLoading: authLoading, user, updateUser } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isCreator, setIsCreator] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [isPending, setIsPending] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Sync state on load
  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.push('/auth/login?redirect=/profile');
      return;
    }

    if (user) {
      setDisplayName(user.display_name || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatar_url || '');
      setIsCreator(user.is_creator || false);
    }
  }, [user, isLoggedIn, authLoading, router]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);
    setProfileSuccess(false);

    try {
      const response = await api.patch('/auth/me', {
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim(),
        is_creator: isCreator,
      });

      // Update auth state context
      updateUser(response.data);
      setProfileSuccess(true);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
      setError(err.response?.data?.error || 'Profile update failed.');
    } finally {
      setIsPending(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    
    setPasswordPending(true);
    setPasswordError(null);
    setPasswordSuccess(false);

    try {
      await api.patch('/auth/me/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });

      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      console.error('Password update failed:', err);
      setPasswordError(err.response?.data?.error || 'Password update failed. Make sure your current password is correct.');
    } finally {
      setPasswordPending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-text-primary">
      {/* Sticky Glass Navbar */}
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
            {user?.is_creator && (
              <Link href="/dashboard" className="text-text-muted hover:text-white transition">
                Dashboard
              </Link>
            )}
            <Link href={`/profile/${user?.username}`} className="text-text-muted hover:text-white transition">
              Public Profile
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Settings viewport */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Settings
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Manage your account profiles, bio details, and settings.
          </p>
        </div>

        {/* Section 1: Edit Profile details */}
        <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
            <User size={16} className="text-brand-amber" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              Profile Details
            </h2>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
                {error}
              </div>
            )}
            
            {profileSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm rounded-lg">
                Profile updated successfully!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">
                  Username (Fixed)
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.username || ''}
                  className="w-full px-3 py-2 border border-zinc-900 rounded-lg bg-zinc-950/60 text-zinc-550 text-xs focus:outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Jack Streamer"
                  className="w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted mb-1">
                Avatar URL
              </label>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="e.g. https://domain.com/avatar.jpg"
                className="w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-muted mb-1">
                Bio / Description
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                rows={3}
                className="w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition resize-none"
              />
            </div>

            <div className="flex items-center gap-3 p-3 bg-zinc-950/40 border border-zinc-900 rounded-xl">
              <input
                id="is-creator-toggle"
                type="checkbox"
                checked={isCreator}
                onChange={(e) => setIsCreator(e.target.checked)}
                className="h-4 w-4 text-brand-amber focus:ring-brand-amber border-zinc-850 rounded bg-zinc-950 cursor-pointer"
              />
              <div className="flex-1 cursor-pointer select-none">
                <label htmlFor="is-creator-toggle" className="block text-xs font-bold text-zinc-200 cursor-pointer">
                  Creator Mode
                </label>
                <span className="text-[10px] text-text-muted block mt-0.5">
                  Allows you to host stream rooms and access the creator dashboard.
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="flex items-center justify-center gap-2 px-5 py-2 border border-transparent rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition disabled:opacity-50 select-none cursor-pointer"
              >
                {isPending ? <Loader2 className="animate-spin h-4 w-4" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Section 2: Change password */}
        <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
            <KeyRound size={16} className="text-brand-amber" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              Change Password
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {passwordError && (
              <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
                {passwordError}
              </div>
            )}
            
            {passwordSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm rounded-lg">
                Password updated successfully!
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">
                  Current Password (Required)
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary text-xs focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber transition"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={passwordPending || !currentPassword || !newPassword}
                className="flex items-center justify-center gap-2 px-5 py-2 border border-transparent rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition disabled:opacity-50 select-none cursor-pointer"
              >
                {passwordPending ? <Loader2 className="animate-spin h-4 w-4" /> : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
