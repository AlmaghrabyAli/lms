export function cn(...classes) {
  return classes
    .flat(Infinity)
    .filter((item) => typeof item === 'string' && item.trim().length > 0)
    .join(' ');
}
