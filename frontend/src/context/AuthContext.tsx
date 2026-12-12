import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import type { User } from '../api/types';
import { clearSession, loadSession, saveSession } from '../lib/session';
import { toast } from '../lib/toast';
import { AuthContext } from './authContextObject';

export function AuthProvider({ children }: { children: ReactNode }) {
  // Restored synchronously from localStorage, so a reload never flashes the login page.
  const [user, setUser] = useState<User | null>(() => loadSession()?.user ?? null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    queryClient.clear(); // never show the previous user's cached bookings
  }, [queryClient]);

  // Any 401 from the API (expired or invalid token): clear the session and go to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!loadSession()) return;
      logout();
      toast.error('Your session has expired. Please log in again.');
      navigate('/login', { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, navigate]);

  const login = useCallback(async (email: string, password: string) => {
    const session = await authApi.login({ email, password });
    saveSession(session);
    setUser(session.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const session = await authApi.register({ name, email, password });
    saveSession(session);
    setUser(session.user);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, register, logout }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
