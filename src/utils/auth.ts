// ============================================================
// DUO LIFE OS — Authentication Utilities
// ============================================================

import bcrypt from 'bcryptjs';
import type { AuthSession } from '../types';

const SALT_ROUNDS = 10;
const SESSION_KEY = 'duo_life_session';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// ── Password ────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ── Session ─────────────────────────────────────────────────

export function saveSession(session: AuthSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): AuthSession | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    const session: AuthSession = JSON.parse(raw);
    if (new Date(session.expiresAt) < new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function createSession(
  userId: number,
  email: string,
  name: string
): AuthSession {
  const session: AuthSession = {
    userId,
    email,
    name,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS),
  };
  saveSession(session);
  return session;
}

// ── Pair Code ───────────────────────────────────────────────

export function generatePairCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
