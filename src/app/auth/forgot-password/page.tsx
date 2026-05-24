'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Loader2, MailCheck } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsPending(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      setResendCooldown(60);
    } catch (err: any) {
      // Always show success to prevent email enumeration, but log error internally
      console.error(err);
      setSubmitted(true);
      setResendCooldown(60);
    } finally {
      setIsPending(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsPending(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setResendCooldown(60);
      alert('Reset link resent!');
    } catch (err: any) {
      console.error(err);
      setResendCooldown(60);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-text-primary">
          Reset password
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          We will send you a recovery link to restore your account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900/50 py-8 px-4 border border-zinc-900 shadow-xl rounded-2xl sm:px-10 backdrop-blur-sm">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="mx-auto h-12 w-12 bg-brand-amber/10 border border-brand-amber/20 rounded-full flex items-center justify-center text-brand-amber">
                <MailCheck size={24} />
              </div>
              <p className="text-sm text-text-muted">
                If that email is registered, a reset link has been sent. Check your inbox.
              </p>
              <div className="pt-2">
                <button
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isPending}
                  className="w-full flex justify-center py-2 px-4 border border-zinc-800 rounded-lg text-sm font-semibold text-text-primary bg-zinc-900 hover:bg-zinc-800 transition disabled:opacity-40 disabled:cursor-not-allowed select-none cursor-pointer"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Email'}
                </button>
              </div>
              <div>
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-brand-amber hover:underline transition"
                >
                  Back to login
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-text-muted">
                  Email address
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber sm:text-sm transition"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-amber transition disabled:opacity-50 select-none cursor-pointer"
                >
                  {isPending ? <Loader2 className="animate-spin h-5 w-5" /> : 'Send Reset Link'}
                </button>
                
                <Link
                  href="/auth/login"
                  className="text-center text-xs font-semibold text-brand-amber hover:text-brand-amber-hover transition"
                >
                  Back to login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
