import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatPercent,
  formatScore,
  getFirstName,
  getHostname,
  getInitials,
  pluralize,
  truncateText,
} from './format.js';

describe('format utilities', () => {
  it('formats durations cleanly', () => {
    expect(formatDuration(null)).toBe('');
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(25)).toBe('25 min');
    expect(formatDuration(60)).toBe('1h');
    expect(formatDuration(65)).toBe('1h 5m');
    expect(formatDuration(120)).toBe('2h');
  });

  it('pluralizes and formats percentages, scores, initials, names, hostnames, and truncation', () => {
    expect(pluralize(1, 'module')).toBe('1 module');
    expect(pluralize(5, 'lesson')).toBe('5 lessons');
    expect(pluralize(2, 'quiz', 'quizzes')).toBe('2 quizzes');
    expect(formatPercent(39.6)).toBe('40%');
    expect(formatScore(85, 100)).toBe('85 / 100');
    expect(getInitials('Demo Student')).toBe('DS');
    expect(getInitials('Ada')).toBe('A');
    expect(getInitials('')).toBe('?');
    expect(getFirstName('Ada Lovelace')).toBe('Ada');
    expect(getHostname('https://developer.mozilla.org/en-US/')).toBe('developer.mozilla.org');
    expect(getHostname('not-a-url')).toBe('not-a-url');
    expect(truncateText('Short', 20)).toBe('Short');
    expect(truncateText('A very long feedback message for truncation', 10)).toBe('A very lon…');
  });
});
