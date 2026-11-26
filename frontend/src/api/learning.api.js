import { apiClient } from './client.js';

/**
 * Fetch course learning outline with per-lesson completion state.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').CourseLearnOutline>}
 */
export async function getCourseLearn(courseId) {
  const response = await apiClient.get(`/courses/${courseId}/learn`);
  return response.data;
}

/**
 * Fetch lesson content and previous/next navigation IDs.
 * @param {number | string} lessonId
 * @returns {Promise<import('./types.js').LessonContent>}
 */
export async function getLesson(lessonId) {
  const response = await apiClient.get(`/lessons/${lessonId}`);
  return response.data;
}

/**
 * Mark a lesson as completed.
 * @param {number | string} lessonId
 * @returns {Promise<import('./types.js').LessonProgressUpdate>}
 */
export async function completeLesson(lessonId) {
  const response = await apiClient.post(`/lessons/${lessonId}/complete`);
  return response.data;
}

/**
 * Unmark a lesson as completed.
 * @param {number | string} lessonId
 * @returns {Promise<import('./types.js').LessonProgressUpdate>}
 */
export async function uncompleteLesson(lessonId) {
  const response = await apiClient.delete(`/lessons/${lessonId}/complete`);
  return response.data;
}
