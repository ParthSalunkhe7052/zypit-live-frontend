'use client';

import React, { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { login } = useAuth();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Exchange code in URL for session (Supabase client handles hash parsing automatically)
        const { data, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (data.session) {
          const access_token = data.session.access_token;
          const refresh_token = data.session.refresh_token;

          if (access_token && refresh_token) {
            login(access_token, refresh_token);
            router.push('/browse');
            return;
          }
        }

        // If no session found directly, try parsing URL parameters manually
        const hash = window.location.hash;
        if (hash) {
          const params = new URLSearchParams(hash.substring(1));
          const access_token = params.get('access_token');
          const refresh_token = params.get('refresh_token');

          if (access_token && refresh_token) {
            login(access_token, refresh_token);
            router.push('/browse');
            return;
          }
        }

        // If all fail, send to login
        router.push('/auth/login?error=Session%20initialization%20failed');
      } catch (err: any) {
        console.error('Callback error:', err);
        router.push(`/auth/login?error=${encodeURIComponent(err.message || 'Authentication failed')}`);
      }
    };

    handleAuthCallback();
  }, [login, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-text-primary">
      <div className="text-center space-y-4">
        <Loader2 className="animate-spin h-10 w-10 text-brand-amber mx-auto" />
        <p className="text-sm text-text-muted">Completing log in, please wait...</p>
      </div>
    </div>
  );
}
