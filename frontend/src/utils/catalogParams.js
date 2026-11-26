import { PAGE_SIZES } from '../constants/limits.js';
import { COURSE_LEVELS } from '../constants/roles.js';

export function parseCatalogParams(searchParams) {
  const search = (searchParams.get('search') || '').trim();
  const category = searchParams.get('category') || '';
  const rawLevel = searchParams.get('level') || '';
  const level = COURSE_LEVELS.includes(rawLevel) ? rawLevel : '';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  return {
    search,
    category,
    level,
    page,
    pageSize: PAGE_SIZES.CATALOG,
  };
}

export function buildCatalogSearchParams(currentParams, updates) {
  const next = new URLSearchParams(currentParams);
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && value !== null && String(value) !== '') {
      next.set(key, String(value));
    } else {
      next.delete(key);
    }
  }
  return next;
}
