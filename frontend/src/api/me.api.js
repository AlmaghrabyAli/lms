import { apiClient } from './client.js';

/**
 * Fetch all enrollments for the authenticated student.
 * @returns {Promise<import('./types.js').Enrollment[]>}
 */
export async function getEnrollments() {
  const response = await apiClient.get('/me/enrollments');
  return response.data;
}

/**
 * Fetch student dashboard overview data.
 * @returns {Promise<import('./types.js').StudentDashboard>}
 */
export async function getDashboard() {
  const response = await apiClient.get('/me/dashboard');
  return response.data;
}

/**
 * Fetch all assignment and quiz grades for the authenticated student.
 * @returns {Promise<import('./types.js').StudentGrades>}
 */
export async function getGrades() {
  const response = await apiClient.get('/me/grades');
  return response.data;
}
