'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { UserResponse } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserResponse | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updatedFields: Partial<UserResponse>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function parseJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  const scheduleTokenRefresh = (token: string) => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    const payload = parseJwt(token);
    if (!payload || !payload.exp) return;

    const expiryTime = payload.exp * 1000;
    const currentTime = Date.now();
    // Refresh 1 minute before expiry, or immediately if already near expiry
    const delay = Math.max(1000, expiryTime - currentTime - 60000);

    refreshTimeoutRef.current = setTimeout(async () => {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
          const { access_token, refresh_token } = response.data;
          login(access_token, refresh_token);
        } catch (error) {
          console.error('Failed to auto refresh token', error);
          logout();
        }
      }
    }, delay);
  };

  const login = (accessToken: string, refreshToken: string) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);

    const payload = parseJwt(accessToken);
    if (payload) {
      const userData: UserResponse = {
        id: payload.sub || payload.id || '',
        email: payload.email || '',
        username: payload.user_metadata?.username || payload.username || '',
        is_creator: payload.user_metadata?.is_creator || payload.is_creator || false,
        avatar_url: payload.user_metadata?.avatar_url || payload.avatar_url,
        bio: payload.user_metadata?.bio || payload.bio,
        display_name: payload.user_metadata?.display_name || payload.display_name,
      };
      setUser(userData);
      setIsLoggedIn(true);
      scheduleTokenRefresh(accessToken);
    }
    setIsLoading(false);
  };

  const logout = () => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsLoggedIn(false);
    setIsLoading(false);
    router.push('/auth/login');
  };

  const updateUser = (updatedFields: Partial<UserResponse>) => {
    setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
  };

  // On mount, check stored session
  useEffect(() => {
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');

    if (accessToken && refreshToken) {
      login(accessToken, refreshToken);
      // Fetch fresh profile from API to ensure sync
      api.get('/auth/me')
        .then((res) => {
          updateUser(res.data);
        })
        .catch((err) => {
          console.warn('Could not sync user profile from server', err);
        });
    } else {
      setIsLoading(false);
    }

    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoggedIn, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
