// ============================================================
// DUO LIFE OS — Authentication Hook
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import { db } from '../db/database';
import type { AuthSession, User } from '../types';
import {
  hashPassword,
  verifyPassword,
  createSession,
  getSession,
  clearSession,
} from '../utils/auth';

interface UseAuth {
  user: AuthSession | null;
  loading: boolean;
  error: string | null;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export function useAuth(): UseAuth {
  const [user, setUser] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Restore session on mount
  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
    }
    setLoading(false);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      setError(null);
      setLoading(true);

      try {
        // Check for existing user
        const existing = await db.users.where('email').equals(email).first();
        if (existing) {
          setError('An account with this email already exists');
          setLoading(false);
          return false;
        }

        // Validate inputs
        if (name.trim().length < 2) {
          setError('Name must be at least 2 characters');
          setLoading(false);
          return false;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return false;
        }

        const passwordHash = await hashPassword(password);

        const newUser: User = {
          email: email.toLowerCase().trim(),
          name: name.trim(),
          passwordHash,
          createdAt: new Date(),
        };

        const id = await db.users.add(newUser);
        const session = createSession(id as number, newUser.email, newUser.name);
        setUser(session);
        setLoading(false);
        return true;
      } catch (err) {
        setError('Registration failed. Please try again.');
        setLoading(false);
        return false;
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setError(null);
      setLoading(true);

      try {
        const user = await db.users
          .where('email')
          .equals(email.toLowerCase().trim())
          .first();

        if (!user || !user.id) {
          setError('Invalid email or password');
          setLoading(false);
          return false;
        }

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
          setError('Invalid email or password');
          setLoading(false);
          return false;
        }

        const session = createSession(user.id, user.email, user.name);
        setUser(session);
        setLoading(false);
        return true;
      } catch (err) {
        setError('Login failed. Please try again.');
        setLoading(false);
        return false;
      }
    },
    []
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const clearErrorFn = useCallback(() => setError(null), []);

  return {
    user,
    loading,
    error,
    register,
    login,
    logout,
    clearError: clearErrorFn,
  };
}
