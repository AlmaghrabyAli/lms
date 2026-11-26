import { apiClient } from './client.js';

/**
 * Fetch platform-wide overview statistics.
 * @returns {Promise<import('./types.js').AdminStats>}
 */
export async function getAdminStats() {
  const response = await apiClient.get('/admin/stats');
  return response.data;
}

/**
 * Fetch paginated user accounts with optional filters.
 * @param {{ search?: string, role?: string, isActive?: boolean | string, page?: number, pageSize?: number }} [params]
 * @returns {Promise<import('./types.js').PagedResult>}
 */
export async function getAdminUsers(params = {}) {
  const clean = {};
  if (params.search) clean.search = params.search;
  if (params.role) clean.role = params.role;
  if (params.isActive !== undefined && params.isActive !== '' && params.isActive !== null) {
    clean.isActive = params.isActive;
  }
  if (params.page) clean.page = params.page;
  if (params.pageSize) clean.pageSize = params.pageSize;

  const response = await apiClient.get('/admin/users', { params: clean });
  return response.data;
}

/**
 * Update a user's role.
 * @param {number | string} userId
 * @param {import('./types.js').UserRole} role
 * @returns {Promise<import('./types.js').AdminUserRow>}
 */
export async function updateUserRole(userId, role) {
  const response = await apiClient.put(`/admin/users/${userId}/role`, { role });
  return response.data;
}

/**
 * Activate or deactivate a user account.
 * @param {number | string} userId
 * @param {boolean} isActive
 * @returns {Promise<import('./types.js').AdminUserRow>}
 */
export async function updateUserActive(userId, isActive) {
  const response = await apiClient.put(`/admin/users/${userId}/active`, { isActive });
  return response.data;
}

/**
 * Fetch paginated courses across all instructors with optional filters.
 * @param {{ search?: string, status?: string, page?: number, pageSize?: number }} [params]
 * @returns {Promise<import('./types.js').PagedResult>}
 */
export async function getAdminCourses(params = {}) {
  const clean = {};
  if (params.search) clean.search = params.search;
  if (params.status) clean.status = params.status;
  if (params.page) clean.page = params.page;
  if (params.pageSize) clean.pageSize = params.pageSize;

  const response = await apiClient.get('/admin/courses', { params: clean });
  return response.data;
}

/**
 * Unpublish a course as an admin.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').AdminCourseRow>}
 */
export async function unpublishAdminCourse(courseId) {
  const response = await apiClient.post(`/admin/courses/${courseId}/unpublish`);
  return response.data;
}
