import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true); // true while checking existing session

  // Restore session from the server (cookie) on first load
  useEffect(() => {
    let active = true;
    authService
      .me()
      .then((data) => active && setUser(data?.user ?? null))
      .catch(() => active && setUser(null))
      .finally(() => active && setInitializing(false));
    return () => {
      active = false;
    };
  }, []);

  const signup = useCallback(async (values) => {
    const data = await authService.signup(values);
    setUser(data.user);
  }, []);

  const login = useCallback(async (values) => {
    const data = await authService.login(values);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null); // always clear local state, even if the request fails
    }
  }, []);

  const value = useMemo(
    () => ({ user, initializing, signup, login, logout }),
    [user, initializing, signup, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
