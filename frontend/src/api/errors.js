import { ERROR_MESSAGES } from './errorMessages.js';

function lowercaseFirst(key) {
  if (!key || typeof key !== 'string') return key;
  return key.charAt(0).toLowerCase() + key.slice(1);
}

const VALIDATION_MESSAGE_MAP = [
  { pattern: /Email field is required/i, message: 'Email is required.' },
  { pattern: /not a valid e-mail address/i, message: 'Enter a valid email address.' },
  { pattern: /FullName field is required/i, message: 'Full name is required.' },
  {
    pattern: /FullName.*minimum length of 2/i,
    message: 'Full name must be between 2 and 100 characters.',
  },
  { pattern: /Password field is required/i, message: 'Password is required.' },
  { pattern: /Password.*minimum length of 8/i, message: 'Password must be at least 8 characters.' },
  { pattern: /Title field is required/i, message: 'Title is required.' },
  { pattern: /Description field is required/i, message: 'Description is required.' },
  { pattern: /Category field is required/i, message: 'Category is required.' },
  { pattern: /Instructions field is required/i, message: 'Instructions are required.' },
  { pattern: /LinkUrl.*http/i, message: 'Link URL must start with http:// or https://.' },
  { pattern: /ThumbnailUrl.*http/i, message: 'Thumbnail URL must start with http:// or https://.' },
  { pattern: /ExternalUrl.*http/i, message: 'External URL must start with http:// or https://.' },
  { pattern: /VideoUrl.*youtube/i, message: 'Only YouTube links are accepted.' },
  {
    pattern: /PassingScorePercent.*between 1 and 100/i,
    message: 'Pass mark must be between 1% and 100%.',
  },
  { pattern: /MaxAttempts.*between 1 and 20/i, message: 'Max attempts must be between 1 and 20.' },
  {
    pattern: /DurationMinutes.*between 1 and 1000/i,
    message: 'Duration must be between 1 and 1000 minutes.',
  },
  { pattern: /MaxScore.*between 1 and 1000/i, message: 'Max score must be between 1 and 1000.' },
];

export function mapValidationMessage(rawMessage) {
  if (!rawMessage || typeof rawMessage !== 'string') return 'Invalid value.';
  for (const rule of VALIDATION_MESSAGE_MAP) {
    if (rule.pattern.test(rawMessage)) {
      return rule.message;
    }
  }
  return rawMessage;
}

export function normalizeError(error) {
  if (
    error &&
    !error.response &&
    error.isNetworkError === undefined &&
    error.status !== undefined
  ) {
    return error;
  }

  if (!error || !error.response) {
    return {
      status: 0,
      title: '',
      detail: '',
      fieldErrors: {},
      isNetworkError: true,
    };
  }

  const { status, data } = error.response;
  const payload = data && typeof data === 'object' ? data : {};
  const rawErrors = payload.errors && typeof payload.errors === 'object' ? payload.errors : {};
  const fieldErrors = {};

  for (const [key, messages] of Object.entries(rawErrors)) {
    const fieldName = lowercaseFirst(key);
    if (Array.isArray(messages) && messages.length > 0) {
      fieldErrors[fieldName] = mapValidationMessage(messages[0]);
    } else if (typeof messages === 'string' && messages.trim()) {
      fieldErrors[fieldName] = mapValidationMessage(messages);
    }
  }

  return {
    status: Number(status) || 0,
    title: typeof payload.title === 'string' ? payload.title : '',
    detail: typeof payload.detail === 'string' ? payload.detail : '',
    fieldErrors,
    isNetworkError: false,
  };
}

export function getErrorMessage(error) {
  const normalized = normalizeError(error);

  if (normalized.isNetworkError) {
    return "We couldn't reach the server. Check your connection and try again.";
  }

  if (normalized.status >= 500) {
    return 'Something went wrong on our side. Please try again later.';
  }

  if (normalized.title && Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, normalized.title)) {
    return normalized.detail &&
      normalized.title !== 'Unauthorized' &&
      normalized.title !== 'An unexpected error occurred'
      ? normalized.detail
      : ERROR_MESSAGES[normalized.title];
  }

  if (normalized.detail) {
    return normalized.detail;
  }

  if (normalized.title && normalized.title !== 'One or more validation errors occurred.') {
    return normalized.title;
  }

  return 'Something went wrong. Please try again.';
}

export function applyServerErrors(error, setError, fieldNames = []) {
  const normalized = normalizeError(error);
  const allowed = new Set(fieldNames);
  const leftover = [];

  for (const [field, message] of Object.entries(normalized.fieldErrors)) {
    if (allowed.size === 0 || allowed.has(field)) {
      setError(field, { type: 'server', message });
    } else {
      leftover.push(message);
    }
  }

  if (leftover.length > 0) {
    return leftover[0];
  }

  if (
    Object.keys(normalized.fieldErrors).length > 0 &&
    normalized.title === 'One or more validation errors occurred.'
  ) {
    return null;
  }

  return getErrorMessage(normalized);
}
