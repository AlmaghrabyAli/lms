import { describe, expect, it } from 'vitest';
import {
  extractYouTubeVideoId,
  isPositiveIntParam,
  isValidHttpUrl,
  isValidYouTubeUrl,
  validateQuestionPayload,
} from './validation.js';

describe('validation utilities', () => {
  it('accepts only positive integer route parameters', () => {
    expect(isPositiveIntParam('1')).toBe(true);
    expect(isPositiveIntParam('42')).toBe(true);
    expect(isPositiveIntParam('0')).toBe(false);
    expect(isPositiveIntParam('-3')).toBe(false);
    expect(isPositiveIntParam('1.5')).toBe(false);
    expect(isPositiveIntParam('abc')).toBe(false);
    expect(isPositiveIntParam(null)).toBe(false);
    expect(isPositiveIntParam(undefined)).toBe(false);
  });

  it('validates YouTube watch, youtu.be, embed, and shorts URLs', () => {
    expect(isValidYouTubeUrl('https://www.youtube.com/watch?v=hJHvdBlWgug')).toBe(true);
    expect(isValidYouTubeUrl('https://youtu.be/hJHvdBlWgug?t=12')).toBe(true);
    expect(isValidYouTubeUrl('https://www.youtube.com/embed/hJHvdBlWgug')).toBe(true);
    expect(isValidYouTubeUrl('https://www.youtube.com/shorts/hJHvdBlWgug')).toBe(true);
    expect(extractYouTubeVideoId('https://youtu.be/hJHvdBlWgug')).toBe('hJHvdBlWgug');

    expect(isValidYouTubeUrl('https://vimeo.com/123456')).toBe(false);
    expect(isValidYouTubeUrl('not-a-url')).toBe(false);
  });

  it('accepts only http and https protocols', () => {
    expect(isValidHttpUrl('https://developer.mozilla.org/en-US/')).toBe(true);
    expect(isValidHttpUrl('http://localhost:5173')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('ftp://example.com')).toBe(false);
    expect(isValidHttpUrl('')).toBe(false);
  });

  it('validates question payload rules across SingleChoice, MultipleChoice, and TrueFalse', () => {
    const validSingle = validateQuestionPayload({
      text: 'Which tag defines a paragraph?',
      type: 'SingleChoice',
      points: 2,
      options: [
        { text: '<p>', isCorrect: true },
        { text: '<div>', isCorrect: false },
      ],
    });
    expect(validSingle).toEqual({});

    const validMulti = validateQuestionPayload({
      text: 'Select all semantic tags.',
      type: 'MultipleChoice',
      points: 3,
      options: [
        { text: '<article>', isCorrect: true },
        { text: '<section>', isCorrect: true },
        { text: '<div>', isCorrect: false },
      ],
    });
    expect(validMulti).toEqual({});

    const duplicateOpts = validateQuestionPayload({
      text: 'Duplicate check',
      type: 'SingleChoice',
      points: 1,
      options: [
        { text: 'Alpha', isCorrect: true },
        { text: 'alpha', isCorrect: false },
      ],
    });
    expect(duplicateOpts.options).toMatch(/distinct/i);

    const allCorrectMulti = validateQuestionPayload({
      text: 'Multi check',
      type: 'MultipleChoice',
      points: 2,
      options: [
        { text: 'A', isCorrect: true },
        { text: 'B', isCorrect: true },
      ],
    });
    expect(allCorrectMulti.options).toMatch(/wrong/i);

    const wrongTrueFalseCount = validateQuestionPayload({
      text: 'TF check',
      type: 'TrueFalse',
      points: 1,
      options: [
        { text: 'True', isCorrect: true },
        { text: 'False', isCorrect: false },
        { text: 'Maybe', isCorrect: false },
      ],
    });
    expect(wrongTrueFalseCount.options).toMatch(/exactly 2/i);

    const invalidPointsAndText = validateQuestionPayload({
      text: 'x',
      type: 'SingleChoice',
      points: 0,
      options: [
        { text: 'A', isCorrect: true },
        { text: 'B', isCorrect: false },
      ],
    });
    expect(invalidPointsAndText.text).toBeTruthy();
    expect(invalidPointsAndText.points).toBeTruthy();
  });
});
