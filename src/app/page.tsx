'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Play, Tv, ChevronRight, Swords, Sparkles, Heart } from 'lucide-react';

export default function LandingPage() {
  const { isLoggedIn, user, logout } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-text-primary">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-zinc-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg bg-brand-amber flex items-center justify-center text-black font-black text-base select-none shadow-[0_0_10px_rgba(245,158,11,0.3)]">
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
                <button
                  onClick={logout}
                  className="text-red-400 hover:text-red-300 transition cursor-pointer font-bold uppercase"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="text-text-muted hover:text-white transition">
                  Login
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-3.5 py-2 border border-transparent rounded-lg bg-brand-amber text-black hover:bg-brand-amber-hover transition shadow-[0_0_10px_rgba(245,158,11,0.15)] select-none cursor-pointer"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Side Copy */}
        <div className="lg:col-span-6 space-y-6 text-left">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-amber/10 border border-brand-amber/20 text-brand-amber text-[10px] font-extrabold uppercase tracking-wider shadow-[0_0_15px_rgba(245,158,11,0.05)]">
            <Sparkles size={10} />
            <span>Pure Licensing & Live Engagement</span>
          </span>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none">
            Interact Live. <br />
            <span className="text-brand-amber bg-gradient-to-r from-brand-amber via-amber-400 to-yellow-500 bg-clip-text text-transparent">
              Earn Together.
            </span>
          </h1>

          <p className="text-sm md:text-base text-text-muted max-w-md leading-relaxed">
            Welcome to the ultimate viewer-creator arena. Stream live games, participate in Trivia, vote on Polls, battle in VVC, and tip creators in real-time.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/go-live"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-transparent rounded-xl text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition shadow-[0_0_20px_rgba(245,158,11,0.2)] hover:scale-[1.02]"
            >
              <Play size={14} className="fill-black" />
              <span>Go Live Now</span>
            </Link>

            <Link
              href="/browse"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-zinc-800 rounded-xl text-sm font-bold text-text-primary bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-700 transition"
            >
              <Tv size={14} />
              <span>Browse Streams</span>
            </Link>
          </div>
        </div>

        {/* Right Side Mockup Component */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative w-full max-w-md border border-zinc-900 bg-zinc-900/10 rounded-2xl p-4 shadow-2xl backdrop-blur-sm overflow-hidden select-none">
            <div className="absolute -inset-px bg-gradient-to-br from-brand-amber/10 via-transparent to-transparent rounded-2xl pointer-events-none" />

            {/* Video Placeholder */}
            <div className="relative aspect-video w-full rounded-xl bg-zinc-950 border border-white/5 flex items-center justify-center overflow-hidden mb-3">
              {/* Decorative Pulsing Status */}
              <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 border border-white/5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                </span>
                <span className="text-[9px] uppercase font-bold text-zinc-300 font-mono tracking-wider">
                  Live Preview
                </span>
              </div>

              <div className="text-center space-y-1">
                <Tv className="h-8 w-8 text-zinc-750 mx-auto" />
                <span className="text-[10px] text-zinc-650 font-bold uppercase tracking-wider">
                  Stream Feed Simulation
                </span>
              </div>
            </div>

            {/* Game Overlay Simulation */}
            <div className="p-3 border border-zinc-900 bg-zinc-950 rounded-xl space-y-3 shadow-inner">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-brand-amber tracking-wider">
                <span className="flex items-center gap-1">
                  <Swords size={10} />
                  <span>Viewer vs Creator Game</span>
                </span>
                <span className="text-text-muted font-mono font-bold">12s left</span>
              </div>
              <h4 className="text-xs font-bold text-zinc-200">
                Will the creator finish the speedrun under 10 minutes?
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 border border-brand-amber text-brand-amber bg-brand-amber/5 text-[10px] font-bold rounded-lg text-center">
                  Yes, easily (78%)
                </div>
                <div className="p-2 border border-zinc-900 bg-zinc-900/50 text-zinc-500 text-[10px] font-bold rounded-lg text-center">
                  No chance (22%)
                </div>
              </div>
            </div>

            {/* Chat preview simulation */}
            <div className="mt-3.5 space-y-2 text-[10px]">
              <div className="flex items-center gap-2">
                <span className="text-brand-amber font-extrabold">Alex_99</span>
                <span className="text-zinc-400">Yes! Tipped ₹50 for good luck!</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-300 font-semibold">SamCodes</span>
                <span className="text-zinc-450">Can't wait to see the run!</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Elegant Footer */}
      <footer className="border-t border-zinc-900 py-8 bg-zinc-950/20 text-center">
        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} Zypit Live. All rights reserved. Built with Next.js & Supabase.
        </p>
      </footer>
    </div>
  );
}
