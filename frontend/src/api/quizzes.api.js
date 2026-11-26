import { apiClient } from './client.js';

/**
 * List published quizzes for a course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').StudentQuizSummary[]>}
 */
export async function getCourseQuizzes(courseId) {
  const response = await apiClient.get(`/courses/${courseId}/quizzes`);
  return response.data;
}

/**
 * Fetch quiz metadata and attempt allowance.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').StudentQuizDetail>}
 */
export async function getQuiz(quizId) {
  const response = await apiClient.get(`/quizzes/${quizId}`);
  return response.data;
}

/**
 * Start a new attempt or resume an existing open attempt.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').QuizAttemptStart>}
 */
export async function startQuizAttempt(quizId) {
  const response = await apiClient.post(`/quizzes/${quizId}/attempts`);
  return response.data;
}

/**
 * Submit answers for an open quiz attempt.
 * @param {number | string} attemptId
 * @param {{ answers: Array<{ questionId: number, selectedOptionIds: number[] }> }} payload
 * @returns {Promise<import('./types.js').QuizAttemptResult>}
 */
export async function submitQuizAttempt(attemptId, payload) {
  const response = await apiClient.post(`/attempts/${attemptId}/submit`, payload);
  return response.data;
}

/**
 * Fetch graded results for a submitted quiz attempt.
 * @param {number | string} attemptId
 * @returns {Promise<import('./types.js').QuizAttemptResult>}
 */
export async function getAttemptResult(attemptId) {
  const response = await apiClient.get(`/attempts/${attemptId}`);
  return response.data;
}

/**
 * Fetch the authenticated student's attempts for a quiz.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').MyQuizAttemptsResponse>}
 */
export async function getMyQuizAttempts(quizId) {
  const response = await apiClient.get(`/quizzes/${quizId}/my-attempts`);
  return response.data;
}
