"use client";

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { apiFetch, clearToken, saveToken } from '../lib/api';
import type { AuthResponse, User } from '../lib/types';
import { trackEvent } from '../lib/tracking';

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem('task_platform_token');
    if (!token) {
      setIsLoading(false);
      return;
    }

    apiFetch<{ user: User }>('/auth/me')
      .then((result) => setUser(result.user))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      async login(email, password) {
        const result = await apiFetch<AuthResponse>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        saveToken(result.accessToken);
        setUser(result.user);
        void trackEvent('logged_in', { authMethod: 'password' });
      },
      async register(email, password) {
        const result = await apiFetch<AuthResponse>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        saveToken(result.accessToken);
        setUser(result.user);
        void trackEvent('registered', { authMethod: 'password' });
      },
      logout() {
        clearToken();
        setUser(null);
      },
    }),
    [isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
