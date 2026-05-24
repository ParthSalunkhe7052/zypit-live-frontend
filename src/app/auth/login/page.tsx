'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [verificationNeeded, setVerificationNeeded] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsPending(true);
    setError(null);
    setVerificationNeeded(false);

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
        remember_me: rememberMe,
      });

      const { access_token, refresh_token } = response.data;
      login(access_token, refresh_token);
      router.push('/browse');
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message || '';

      if (status === 401) {
        setError('Incorrect email or password.');
      } else if (status === 403 || message.toLowerCase().includes('verify')) {
        setVerificationNeeded(true);
        setError('Please verify your email first.');
      } else {
        setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      }
    } finally {
      setIsPending(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await api.post('/auth/resend-verification', { email });
      alert('Verification link resent! Check your inbox.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to resend verification. Please try again later.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-text-primary">
          Log in to <span className="text-brand-amber bg-gradient-to-r from-brand-amber to-amber-500 bg-clip-text text-transparent">Zypit Live</span>
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          Or{' '}
          <Link href="/auth/signup" className="font-semibold text-brand-amber hover:text-brand-amber-hover transition">
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900/50 py-8 px-4 border border-zinc-900 shadow-xl rounded-2xl sm:px-10 backdrop-blur-sm">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg flex flex-col gap-2">
                <span>{error}</span>
                {verificationNeeded && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="text-left font-bold text-brand-amber hover:underline text-xs"
                  >
                    Resend verification link
                  </button>
                )}
              </div>
            )}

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

            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="block text-sm font-medium text-text-muted">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-semibold text-brand-amber hover:text-brand-amber-hover transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 pr-10 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber sm:text-sm transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-text-muted"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-brand-amber focus:ring-brand-amber border-zinc-850 rounded bg-zinc-950 cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-text-muted cursor-pointer select-none">
                  Remember me
                </label>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-amber transition disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer"
              >
                {isPending ? <Loader2 className="animate-spin h-5 w-5" /> : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
