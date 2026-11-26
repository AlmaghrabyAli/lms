import { apiClient } from './client.js';

/**
 * List published courses with optional search, category, level, and pagination.
 * @param {{ search?: string, category?: string, level?: string, page?: number, pageSize?: number }} [params]
 * @returns {Promise<import('./types.js').PagedResult>}
 */
export async function getCourses(params = {}) {
  const cleanParams = {};
  if (params.search) cleanParams.search = params.search;
  if (params.category) cleanParams.category = params.category;
  if (params.level) cleanParams.level = params.level;
  if (params.page) cleanParams.page = params.page;
  if (params.pageSize) cleanParams.pageSize = params.pageSize;

  const response = await apiClient.get('/courses', { params: cleanParams });
  return response.data;
}

/**
 * Fetch distinct categories from published courses.
 * @returns {Promise<string[]>}
 */
export async function getCategories() {
  const response = await apiClient.get('/courses/categories');
  return response.data;
}

/**
 * Fetch full public course details by slug.
 * @param {string} slug
 * @returns {Promise<import('./types.js').CourseDetails>}
 */
export async function getCourseBySlug(slug) {
  const response = await apiClient.get(`/courses/${encodeURIComponent(slug)}`);
  return response.data;
}

/**
 * Enroll the authenticated student into a published course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').Enrollment>}
 */
export async function enrollInCourse(courseId) {
  const response = await apiClient.post(`/courses/${courseId}/enroll`);
  return response.data;
}
