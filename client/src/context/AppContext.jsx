import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiFetch, getToken, setToken } from '../api/client';

const AppContext = createContext(null);

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('iu-t');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('iu-t', next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastOpen(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastOpen(false), 2300);
  }, []);

  const openModal = useCallback((node) => setModalContent(node), []);
  const closeModal = useCallback(() => setModalContent(null), []);

  const refreshSession = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }
    try {
      const data = await apiFetch('/api/auth/me');
      setUser(data.user || null);
      setIsAdmin(Boolean(data.isAdmin));
    } catch {
      setToken('');
      setUser(null);
      setIsAdmin(false);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email, password) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    setToken(data.token);
    setUser(data.user);
    setIsAdmin(false);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    setToken(data.token);
    setUser(data.user);
    setIsAdmin(false);
    return data;
  }, []);

  const adminLogin = useCallback(async (passcode) => {
    const data = await apiFetch('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ passcode })
    });
    setToken(data.token);
    setUser(null);
    setIsAdmin(true);
    return data;
  }, []);

  const logout = useCallback(() => {
    setToken('');
    setUser(null);
    setIsAdmin(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        toastMsg,
        toastOpen,
        showToast,
        modalContent,
        openModal,
        closeModal,
        user,
        setUser,
        isAdmin,
        authReady,
        refreshSession,
        login,
        register,
        adminLogin,
        logout
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
