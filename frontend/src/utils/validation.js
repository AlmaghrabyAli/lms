import { VALIDATION_LIMITS } from '../constants/limits.js';

const YOUTUBE_PATTERNS = [
  /^https?:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{6,})/i,
  /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([A-Za-z0-9_-]{6,})(?:[?#].*)?$/i,
  /^https?:\/\/(?:www\.)?youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})(?:[?#].*)?$/i,
  /^https?:\/\/youtu\.be\/([A-Za-z0-9_-]{6,})(?:[?#].*)?$/i,
];

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

export function isPositiveIntParam(value) {
  if (value === null || value === undefined) return false;
  return POSITIVE_INT_REGEX.test(String(value).trim());
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractYouTubeVideoId(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  for (const pattern of YOUTUBE_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export function isValidYouTubeUrl(value) {
  return Boolean(extractYouTubeVideoId(value));
}

export function validateQuestionPayload({ text, type, points, options }) {
  const errors = {};
  const trimmedText = typeof text === 'string' ? text.trim() : '';
  if (
    trimmedText.length < VALIDATION_LIMITS.QUESTION_TEXT_MIN ||
    trimmedText.length > VALIDATION_LIMITS.QUESTION_TEXT_MAX
  ) {
    errors.text = `Question text must be between ${VALIDATION_LIMITS.QUESTION_TEXT_MIN} and ${VALIDATION_LIMITS.QUESTION_TEXT_MAX} characters.`;
  }

  const numPoints = Number(points);
  if (
    !Number.isInteger(numPoints) ||
    numPoints < VALIDATION_LIMITS.QUESTION_POINTS_MIN ||
    numPoints > VALIDATION_LIMITS.QUESTION_POINTS_MAX
  ) {
    errors.points = `Points must be a whole number between ${VALIDATION_LIMITS.QUESTION_POINTS_MIN} and ${VALIDATION_LIMITS.QUESTION_POINTS_MAX}.`;
  }

  const list = Array.isArray(options) ? options : [];
  if (type === 'TrueFalse') {
    if (list.length !== 2) {
      errors.options = 'True/False questions must have exactly 2 options.';
    }
  } else if (
    list.length < VALIDATION_LIMITS.OPTIONS_MIN ||
    list.length > VALIDATION_LIMITS.OPTIONS_MAX
  ) {
    errors.options = `Provide between ${VALIDATION_LIMITS.OPTIONS_MIN} and ${VALIDATION_LIMITS.OPTIONS_MAX} answer options.`;
  }

  if (!errors.options) {
    const normalizedTexts = [];
    for (let i = 0; i < list.length; i += 1) {
      const optText = typeof list[i]?.text === 'string' ? list[i].text.trim() : '';
      if (
        optText.length < VALIDATION_LIMITS.OPTION_TEXT_MIN ||
        optText.length > VALIDATION_LIMITS.OPTION_TEXT_MAX
      ) {
        errors.options = `Option ${i + 1} must be between ${VALIDATION_LIMITS.OPTION_TEXT_MIN} and ${VALIDATION_LIMITS.OPTION_TEXT_MAX} characters.`;
        break;
      }
      normalizedTexts.push(optText.toLowerCase());
    }
    if (!errors.options && new Set(normalizedTexts).size !== normalizedTexts.length) {
      errors.options = 'Options must be distinct (case-insensitive).';
    }
  }

  if (!errors.options) {
    const correctCount = list.filter((o) => Boolean(o?.isCorrect)).length;
    if (type === 'SingleChoice' || type === 'TrueFalse') {
      if (correctCount !== 1) {
        errors.options = 'Mark exactly one option as correct.';
      }
    } else if (correctCount < 1 || correctCount >= list.length) {
      errors.options = 'Mark at least one correct option and leave at least one wrong option.';
    }
  }

  return errors;
}
