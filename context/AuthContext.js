import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  USER_TOKEN_KEY,
  getProfile,
  loginUser as apiLogin,
  registerUser as apiRegister
} from '../utils/userApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [checking, setChecking] = useState(true);

  const logout = useCallback(() => {
    if (typeof window !== 'undefined') localStorage.removeItem(USER_TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await apiLogin(email, password);
    localStorage.setItem(USER_TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const setSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(USER_TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(USER_TOKEN_KEY);
    if (!saved) {
      setChecking(false);
      return;
    }

    getProfile(saved)
      .then((data) => {
        setToken(saved);
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem(USER_TOKEN_KEY);
      })
      .finally(() => setChecking(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      authed: Boolean(user && token),
      checking,
      login,
      logout,
      setSession
    }),
    [user, token, checking, login, logout, setSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { apiRegister as registerUser };
