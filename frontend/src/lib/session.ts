import type { User } from '../api/types';

const KEY = 'encore.session';

export interface Session {
  token: string;
  user: User;
}

/** The session lives in localStorage so it survives reloads (spec requirement). */
export const sessionStorageKey = KEY;

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    return parsed.token && parsed.user ? (parsed as Session) : null;
  } catch {
    return null; // corrupted storage: treat as logged out
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}

export const getToken = (): string | null => loadSession()?.token ?? null;
