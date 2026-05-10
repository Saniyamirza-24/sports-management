import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { api } from '@/services/api';

export type Role = 'GUEST' | 'STUDENT' | 'MAINTAINER' | 'ADMIN';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isGuest: boolean;
  initialized: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setTokens: (accessToken: string, user: AuthUser) => void;
  continueAsGuest: () => void;
  refreshToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Module-level flag — survives StrictMode remounts, prevents double refresh call
let _sessionRestoreAttempted = false;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    isGuest: false,
    initialized: false,
  });

  // On mount: try to restore session from httpOnly refresh token cookie
  useEffect(() => {
    if (_sessionRestoreAttempted) return;
    _sessionRestoreAttempted = true;

    api.post('/auth/refresh')
      .then(({ data }) => {
        setState({ user: data.user, accessToken: data.accessToken, isGuest: false, initialized: true });
      })
      .catch(() => {
        setState(prev => ({ ...prev, initialized: true }));
      });
  }, []);

  const setTokens = useCallback((accessToken: string, user: AuthUser) => {
    setState(prev => ({ ...prev, user, accessToken, isGuest: false }));
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const { data } = await api.post('/auth/login', { email, password });
    setState(prev => ({ ...prev, user: data.user, accessToken: data.accessToken, isGuest: false }));
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    setState(prev => ({ ...prev, user: null, accessToken: null, isGuest: false }));
  }, []);

  const continueAsGuest = useCallback(() => {
    setState(prev => ({ ...prev, user: null, accessToken: null, isGuest: true }));
  }, []);

  const refreshToken = useCallback(async (): Promise<string> => {
    const { data } = await api.post('/auth/refresh');
    setState(prev => ({ ...prev, accessToken: data.accessToken, user: data.user ?? prev.user }));
    return data.accessToken;
  }, []);

  // Block render until session restore attempt completes — prevents flash-redirect on protected routes
  if (!state.initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout, setTokens, continueAsGuest, refreshToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
