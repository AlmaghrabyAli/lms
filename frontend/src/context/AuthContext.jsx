import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getMeRequest, loginRequest, registerRequest } from '../api/auth.api.js';
import { registerUnauthorizedHandler, resetUnauthorizedGuard } from '../api/client.js';
import { useToast } from '../hooks/useToast.js';
import { PATHS } from '../routes/paths.js';
import { clearStoredSession, getStoredSession, setStoredSession } from '../utils/session.js';
import { AuthContext } from './authContextValue.js';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getStoredSession()));
  const queryClient = useQueryClient();
  const toast = useToast();

  useEffect(() => {
    const initial = getStoredSession();
    if (!initial?.accessToken) {
      return undefined;
    }

    let active = true;
    getMeRequest()
      .then((freshUser) => {
        if (!active) return;
        const current = getStoredSession();
        if (!current) {
          setSession(null);
          return;
        }
        const nextSession = { ...current, user: freshUser };
        setStoredSession(nextSession);
        setSession(nextSession);
      })
      .catch(() => {
        if (!active) return;
        const current = getStoredSession();
        if (!current) {
          setSession(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(({ hadSession }) => {
      clearStoredSession();
      setSession(null);
      queryClient.clear();
      if (hadSession) {
        toast.info('Session expired', 'Your session has expired. Please log in again.');
      }
      const from = `${window.location.pathname}${window.location.search}`;
      window.dispatchEvent(
        new CustomEvent('darsly:navigate', {
          detail: {
            to: PATHS.login,
            replace: true,
            state: from && from !== PATHS.login ? { from } : undefined,
          },
        }),
      );
    });
  }, [queryClient, toast]);

  const login = useCallback(
    async (email, password) => {
      const auth = await loginRequest({ email, password });
      setStoredSession(auth);
      setSession(auth);
      resetUnauthorizedGuard();
      queryClient.clear();
      return auth;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload) => {
      const auth = await registerRequest(payload);
      setStoredSession(auth);
      setSession(auth);
      resetUnauthorizedGuard();
      queryClient.clear();
      return auth;
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
    queryClient.clear();
    window.dispatchEvent(
      new CustomEvent('darsly:navigate', {
        detail: { to: PATHS.home, replace: true },
      }),
    );
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      role: session?.user?.role || null,
      accessToken: session?.accessToken || null,
      isAuthenticated: Boolean(session?.accessToken && session?.user),
      isInitializing,
      login,
      register,
      logout,
    }),
    [session, isInitializing, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
