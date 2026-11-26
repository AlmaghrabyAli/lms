import { apiClient } from './client.js';

/**
 * List published assignments for a course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').StudentAssignmentSummary[]>}
 */
export async function getCourseAssignments(courseId) {
  const response = await apiClient.get(`/courses/${courseId}/assignments`);
  return response.data;
}

/**
 * Fetch assignment details including mySubmission if present.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').StudentAssignmentDetail>}
 */
export async function getAssignment(assignmentId) {
  const response = await apiClient.get(`/assignments/${assignmentId}`);
  return response.data;
}

/**
 * Submit or resubmit student work for an assignment.
 * @param {number | string} assignmentId
 * @param {{ textContent: string | null, linkUrl: string | null }} payload
 * @returns {Promise<import('./types.js').Submission>}
 */
export async function submitAssignment(assignmentId, payload) {
  const response = await apiClient.post(`/assignments/${assignmentId}/submission`, payload);
  return response.data;
}

/**
 * Fetch the student's current submission for an assignment directly.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').Submission>}
 */
export async function getMySubmission(assignmentId) {
  const response = await apiClient.get(`/assignments/${assignmentId}/my-submission`);
  return response.data;
}
