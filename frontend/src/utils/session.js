import { STORAGE_KEYS } from '../constants/limits.js';
import { parseApiDate } from './dates.js';

export const SESSION_STORAGE_KEY = STORAGE_KEYS.SESSION;

export function isSessionExpired(session) {
  if (!session || !session.accessToken || !session.expiresAtUtc) {
    return true;
  }
  const expiresAt = parseApiDate(session.expiresAtUtc);
  if (!expiresAt) return true;
  return expiresAt.getTime() <= Date.now();
}

export function getStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (isSessionExpired(parsed)) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setStoredSession(session) {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function clearStoredSession() {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
