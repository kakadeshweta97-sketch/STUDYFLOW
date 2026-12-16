import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, setInMemoryToken, usersApi } from '../services/api';
import type { StudentType, User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  theme: 'light' | 'dark';
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    confirmPassword: string,
    studentType: StudentType
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUserState: (user: User) => void;
  toggleTheme: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const THEME_PREF_KEY = 'studyflow_theme';

function applyThemeClass(mode: 'light' | 'dark'): void {
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_PREF_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    applyThemeClass(theme);
    try {
      localStorage.setItem(THEME_PREF_KEY, theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.user);
      if (res.user.theme === 'dark' || res.user.theme === 'light') {
        setTheme(res.user.theme);
      }
    } catch {
      setUser(null);
      setInMemoryToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const res = await authApi.login({ email, password, rememberMe });
    setInMemoryToken(res.token);
    setUser(res.user);
    setTheme(res.user.theme);
  }, []);

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      confirmPassword: string,
      studentType: StudentType
    ) => {
      const res = await authApi.register({
        name,
        email,
        password,
        confirmPassword,
        studentType,
      });
      setInMemoryToken(res.token);
      setUser(res.user);
      setTheme(res.user.theme);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setInMemoryToken(null);
      setUser(null);
    }
  }, []);

  const toggleTheme = useCallback(async () => {
    const nextTheme: 'light' | 'dark' = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (user) {
      try {
        const res = await usersApi.updateProfile({ theme: nextTheme });
        setUser(res.user);
      } catch {
        // local UI preference still updates cleanly
      }
    }
  }, [theme, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        theme,
        login,
        register,
        logout,
        refreshUser,
        setUserState: setUser,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
