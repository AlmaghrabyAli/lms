import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatRelativeDue,
  fromDateTimeLocalValue,
  isPast,
  parseApiDate,
  toDateTimeLocalValue,
} from './dates.js';

describe('dates utilities', () => {
  it('appends Z to zone-less 7-digit UTC strings from the API', () => {
    const parsed = parseApiDate('2026-11-20T16:12:36.3710443');
    expect(parsed).toBeInstanceOf(Date);
    expect(parsed?.toISOString()).toBe('2026-11-20T16:12:36.371Z');
  });

  it('preserves explicit timezone offsets and Z', () => {
    const zDate = parseApiDate('2026-12-01T21:00:00Z');
    expect(zDate?.toISOString()).toBe('2026-12-01T21:00:00.000Z');

    const offsetDate = parseApiDate('2026-12-01T21:00:00+02:00');
    expect(offsetDate?.toISOString()).toBe('2026-12-01T19:00:00.000Z');
  });

  it('returns null on invalid or empty input', () => {
    expect(parseApiDate(null)).toBeNull();
    expect(parseApiDate('')).toBeNull();
    expect(parseApiDate('not-a-date')).toBeNull();
  });

  it('formats dates and datetimes into readable en-US strings', () => {
    expect(formatDate('2026-12-01T12:00:00')).toMatch(/2026/);
    expect(formatDateTime('2026-12-01T12:00:00')).toMatch(/2026/);
  });

  it('distinguishes overdue, today, tomorrow, and future due dates', () => {
    const now = new Date('2026-11-20T10:00:00Z');
    expect(formatRelativeDue('2026-11-19T10:00:00', now)).toBe('Overdue');
    expect(formatRelativeDue('2026-11-20T23:59:00Z', now)).toBe('Due today');
    expect(formatRelativeDue('2026-11-21T23:59:00Z', now)).toBe('Due tomorrow');
    expect(formatRelativeDue('2026-12-04T23:59:00Z', now)).toBe('Due in 14 days');
    expect(isPast('2026-11-19T10:00:00', now)).toBe(true);
    expect(isPast('2026-11-21T10:00:00', now)).toBe(false);
  });

  it('formats local Y-M-D without UTC shift', () => {
    const local = new Date(2026, 10, 5, 23, 55, 0);
    expect(toDateTimeLocalValue(local)).toBe('2026-11-05T23:55');
  });

  it('round-trips datetime-local values to UTC ISO strings with Z', () => {
    expect(toDateTimeLocalValue(null)).toBe('');
    expect(fromDateTimeLocalValue('')).toBeNull();

    const localStr = '2026-12-01T14:30';
    const utcIso = fromDateTimeLocalValue(localStr);
    expect(utcIso).toBeTruthy();
    expect(utcIso?.endsWith('Z')).toBe(true);
    expect(toDateTimeLocalValue(utcIso)).toBe(localStr);
  });
});
