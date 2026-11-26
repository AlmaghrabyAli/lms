const HAS_ZONE_REGEX = /(Z|[+-]\d{2}:?\d{2})$/i;
const FRACTIONAL_SECONDS_REGEX = /\.(\d{3})\d+/;

export function parseApiDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  let normalized = trimmed.replace(FRACTIONAL_SECONDS_REGEX, '.$1');
  if (!HAS_ZONE_REGEX.test(normalized)) {
    normalized = `${normalized}Z`;
  }

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value) {
  const date = parseApiDate(value);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(value) {
  const date = parseApiDate(value);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  const date = parseApiDate(value);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function isPast(value, now = new Date()) {
  const date = parseApiDate(value);
  if (!date) return false;
  return date.getTime() < now.getTime();
}

export function formatRelativeDue(dueDate, now = new Date()) {
  const due = parseApiDate(dueDate);
  if (!due) return '';
  if (due.getTime() < now.getTime()) {
    return 'Overdue';
  }

  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due in ${diffDays} days`;
}

export function toDateTimeLocalValue(value) {
  const d = parseApiDate(value);
  if (!d) return '';
  const pad2 = (n) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` +
    `T${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  );
}

export function fromDateTimeLocalValue(localValue) {
  if (!localValue || typeof localValue !== 'string') return null;
  const trimmed = localValue.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}
