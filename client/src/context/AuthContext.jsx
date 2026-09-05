import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);
const STORAGE_KEY = 'moneymind.auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const { user: storedUser, token: storedToken } = JSON.parse(stored);
      api.setAuthToken(storedToken);
      setUser(storedUser);
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  function persist(nextUser, nextToken) {
    api.setAuthToken(nextToken);
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: nextUser, token: nextToken }));
  }

  async function register(email, password) {
    const result = await api.post('/auth/register', { email, password });
    persist(result.user, result.token);
  }

  async function login(email, password) {
    const result = await api.post('/auth/login', { email, password });
    persist(result.user, result.token);
  }

  async function updateName(name) {
    const result = await api.patch('/auth/me', { name });
    persist(result.user, token);
  }

  async function updateProfile(partial) {
    const result = await api.patch('/auth/me', partial);
    persist(result.user, token);
  }

  async function changePassword(currentPassword, newPassword) {
    await api.post('/auth/change-password', { currentPassword, newPassword });
  }

  async function deleteAccount(password) {
    await api.del('/auth/me', { password });
    logout();
  }

  function logout() {
    api.setAuthToken(null);
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  const value = useMemo(
    () => ({ user, token, loading, register, login, logout, updateName, updateProfile, changePassword, deleteAccount }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
