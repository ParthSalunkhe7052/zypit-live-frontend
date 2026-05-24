'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    setPasswordStrength(score);
  }, [password]);

  useEffect(() => {
    // Supabase places access_token in the URL hash for recovery/confirmation links
    const hash = window.location.hash;
    const searchParams = new URLSearchParams(window.location.search);
    
    let hasAccessToken = false;
    
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      if (params.get('access_token')) {
        hasAccessToken = true;
      }
    }
    
    if (searchParams.get('token') || searchParams.get('access_token')) {
      hasAccessToken = true;
    }

    // Also check if Supabase has set an active recovery session in memory
    supabase.auth.getSession().then(({ data }) => {
      if (data.session || hasAccessToken) {
        setHasToken(true);
      } else {
        setError('No active password reset session found. Please request a new link.');
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsPending(true);
    setError(null);
    setMessage(null);

    try {
      const { error: resetError } = await supabase.auth.updateUser({
        password: password,
      });

      if (resetError) {
        throw resetError;
      }

      setMessage('Password updated successfully! Redirecting you to login...');
      
      // Clean tokens from local storage to prevent session leak
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');

      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setIsPending(false);
    }
  };

  const isFormValid = password.length >= 8 && password === confirmPassword;

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col justify-center py-12 sm:px-6 lg:px-8 bg-zinc-950">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-text-primary">
          Enter new password
        </h2>
        <p className="mt-2 text-center text-sm text-text-muted">
          Choose a secure password with at least 8 characters.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900/50 py-8 px-4 border border-zinc-900 shadow-xl rounded-2xl sm:px-10 backdrop-blur-sm">
          {error && !hasToken ? (
            <div className="text-center space-y-4">
              <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
                {error}
              </div>
              <div>
                <Link
                  href="/auth/forgot-password"
                  className="w-full flex justify-center py-2 px-4 border border-zinc-800 rounded-lg text-sm font-semibold text-text-primary bg-zinc-900 hover:bg-zinc-800 transition"
                >
                  Request a new link
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="p-3 bg-red-950/40 border border-red-900/50 text-red-400 text-sm rounded-lg">
                  {error}
                </div>
              )}

              {message && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm rounded-lg">
                  {message}
                </div>
              )}

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-text-muted">
                  New Password
                </label>
                <div className="mt-1 relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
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

                {password.length > 0 && (
                  <div className="mt-1.5">
                    <div className="flex gap-1.5 h-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-full flex-1 rounded transition ${
                            passwordStrength >= level
                              ? passwordStrength === 1
                                ? 'bg-red-500'
                                : passwordStrength === 2
                                ? 'bg-amber-500'
                                : passwordStrength === 3
                                ? 'bg-blue-500'
                                : 'bg-emerald-500'
                              : 'bg-zinc-800'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-text-muted">
                  Confirm Password
                </label>
                <div className="mt-1">
                  <input
                    id="confirm-password"
                    name="confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-text-primary placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-brand-amber focus:border-brand-amber sm:text-sm transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isPending || !isFormValid}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-brand-amber hover:bg-brand-amber-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-amber transition disabled:opacity-50 select-none cursor-pointer"
                >
                  {isPending ? <Loader2 className="animate-spin h-5 w-5" /> : 'Reset Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
