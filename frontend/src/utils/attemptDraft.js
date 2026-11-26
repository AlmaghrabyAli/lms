import { STORAGE_KEYS } from '../constants/limits.js';

export function getAttemptStorageKey(attemptId) {
  return `${STORAGE_KEYS.ATTEMPT_DRAFT_PREFIX}${attemptId}`;
}

export function readAttemptDraft(attemptId) {
  if (!attemptId) return {};
  try {
    const raw = window.sessionStorage.getItem(getAttemptStorageKey(attemptId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function writeAttemptDraft(attemptId, selections) {
  if (!attemptId) return;
  try {
    window.sessionStorage.setItem(getAttemptStorageKey(attemptId), JSON.stringify(selections));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAttemptDraft(attemptId) {
  if (!attemptId) return;
  try {
    window.sessionStorage.removeItem(getAttemptStorageKey(attemptId));
  } catch {
    // Ignore storage access errors
  }
}
