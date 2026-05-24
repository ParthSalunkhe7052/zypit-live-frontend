'use client';

import React from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-center items-center py-12 px-4 bg-zinc-950 text-text-primary text-center">
      <div className="space-y-6 max-w-sm">
        <div className="mx-auto h-16 w-16 bg-brand-amber/15 border border-brand-amber/30 rounded-full flex items-center justify-center text-brand-amber animate-pulse">
          <HelpCircle size={32} />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">404</h1>
          <h2 className="text-lg font-bold text-zinc-300">Page Not Found</h2>
          <p className="text-xs text-text-muted">
            The page you are looking for does not exist or has been moved.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/browse"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold text-black bg-brand-amber hover:bg-brand-amber-hover transition select-none cursor-pointer"
          >
            <span>Back to Browse</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
