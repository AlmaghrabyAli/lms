import { describe, expect, it } from 'vitest';
import {
  clearAttemptDraft,
  getAttemptStorageKey,
  readAttemptDraft,
  writeAttemptDraft,
} from './attemptDraft.js';
import { buildCatalogSearchParams, parseCatalogParams } from './catalogParams.js';
import { cn } from './cn.js';
import {
  computeProgressPercent,
  countModuleCompleted,
  findFirstIncompleteLessonId,
} from './progress.js';
import { queryKeys } from './query-keys.js';
import {
  clearStoredSession,
  getStoredSession,
  isSessionExpired,
  SESSION_STORAGE_KEY,
  setStoredSession,
} from './session.js';

describe('session storage helpers', () => {
  it('stores and retrieves a valid unexpired session', () => {
    const valid = {
      accessToken: 'tok',
      expiresAtUtc: new Date(Date.now() + 3600_000).toISOString(),
      user: { id: 1, role: 'Student' },
    };
    setStoredSession(valid);
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toBeTruthy();
    expect(getStoredSession()).toEqual(valid);

    clearStoredSession();
    expect(getStoredSession()).toBeNull();
  });

  it('rejects missing, corrupt, and expired sessions', () => {
    window.localStorage.setItem(SESSION_STORAGE_KEY, '{bad-json');
    expect(getStoredSession()).toBeNull();

    const expired = {
      accessToken: 'tok',
      expiresAtUtc: '2020-01-01T00:00:00Z',
    };
    expect(isSessionExpired(expired)).toBe(true);
    setStoredSession(expired);
    expect(getStoredSession()).toBeNull();
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});

describe('attemptDraft sessionStorage helpers', () => {
  it('reads, writes, and clears draft answers keyed by darsly.attempt.<id>', () => {
    expect(getAttemptStorageKey(42)).toBe('darsly.attempt.42');
    expect(readAttemptDraft(42)).toEqual({});

    writeAttemptDraft(42, { 1: [10], 2: [20, 21] });
    expect(readAttemptDraft(42)).toEqual({ 1: [10], 2: [20, 21] });

    window.sessionStorage.setItem('darsly.attempt.42', '[]');
    expect(readAttemptDraft(42)).toEqual({});

    clearAttemptDraft(42);
    expect(readAttemptDraft(42)).toEqual({});
  });
});

describe('catalogParams helpers', () => {
  it('parses valid query parameters and sanitizes invalid level/page', () => {
    const params = parseCatalogParams(
      new URLSearchParams('search=%20react%20&category=Web&level=Advanced&page=3'),
    );
    expect(params).toEqual({
      search: 'react',
      category: 'Web',
      level: 'Advanced',
      page: 3,
      pageSize: 12,
    });

    const sanitized = parseCatalogParams(new URLSearchParams('level=Bogus&page=-2'));
    expect(sanitized.level).toBe('');
    expect(sanitized.page).toBe(1);
  });

  it('builds updated search params removing empty values', () => {
    const next = buildCatalogSearchParams(new URLSearchParams('search=js&level=Beginner&page=2'), {
      level: '',
      page: '',
    });
    expect(next.toString()).toBe('search=js');
  });
});

describe('progress, queryKeys, and cn helpers', () => {
  it('computes percentages, module completion counts, and first incomplete lesson', () => {
    expect(computeProgressPercent(2, 5)).toBe(40);
    expect(computeProgressPercent(0, 0)).toBe(0);

    const modules = [
      {
        id: 1,
        lessons: [
          { id: 10, isCompleted: true },
          { id: 11, isCompleted: false },
        ],
      },
      { id: 2, lessons: [{ id: 12, isCompleted: false }] },
    ];
    expect(findFirstIncompleteLessonId(modules)).toBe(11);
    expect(countModuleCompleted(modules[0])).toEqual({ completed: 1, total: 2 });

    const allDone = [{ id: 1, lessons: [{ id: 10, isCompleted: true }] }];
    expect(findFirstIncompleteLessonId(allDone)).toBe(10);
    expect(findFirstIncompleteLessonId([])).toBeNull();
  });

  it('produces numeric normalized query keys and merges class names', () => {
    expect(queryKeys.learn('5')).toEqual(['learn', 5]);
    expect(queryKeys.instructorCourse('7')).toEqual(['instructor-course', 7]);
    expect(queryKeys.adminUsers({ page: 1 })).toEqual(['admin-users', { page: 1 }]);
    expect(cn('px-2', false, 'py-1')).toBe('px-2 py-1');
  });
});
