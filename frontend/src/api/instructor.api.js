import { apiClient } from './client.js';

/**
 * List courses owned by the authenticated instructor.
 * @param {{ page?: number, pageSize?: number }} [params]
 * @returns {Promise<import('./types.js').PagedResult>}
 */
export async function getInstructorCourses(params = {}) {
  const clean = {};
  if (params.page) clean.page = params.page;
  if (params.pageSize) clean.pageSize = params.pageSize;
  const response = await apiClient.get('/instructor/courses', { params: clean });
  return response.data;
}

/**
 * Create a draft course.
 * @param {{ title: string, description: string, category: string, level: import('./types.js').CourseLevel, thumbnailUrl?: string | null }} payload
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function createInstructorCourse(payload) {
  const response = await apiClient.post('/instructor/courses', payload);
  return response.data;
}

/**
 * Fetch instructor course workspace detail.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function getInstructorCourse(courseId) {
  const response = await apiClient.get(`/instructor/courses/${courseId}`);
  return response.data;
}

/**
 * Update an instructor course.
 * @param {number | string} courseId
 * @param {{ title: string, description: string, category: string, level: import('./types.js').CourseLevel, thumbnailUrl?: string | null }} payload
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function updateInstructorCourse(courseId, payload) {
  const response = await apiClient.put(`/instructor/courses/${courseId}`, payload);
  return response.data;
}

/**
 * Publish an instructor course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function publishInstructorCourse(courseId) {
  const response = await apiClient.post(`/instructor/courses/${courseId}/publish`);
  return response.data;
}

/**
 * Unpublish an instructor course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function unpublishInstructorCourse(courseId) {
  const response = await apiClient.post(`/instructor/courses/${courseId}/unpublish`);
  return response.data;
}

/**
 * Delete a draft course without enrollments.
 * @param {number | string} courseId
 * @returns {Promise<void>}
 */
export async function deleteInstructorCourse(courseId) {
  await apiClient.delete(`/instructor/courses/${courseId}`);
}

/**
 * Add a module to a course.
 * @param {number | string} courseId
 * @param {{ title: string }} payload
 * @returns {Promise<import('./types.js').InstructorModule>}
 */
export async function createModule(courseId, payload) {
  const response = await apiClient.post(`/instructor/courses/${courseId}/modules`, payload);
  return response.data;
}

/**
 * Rename a module.
 * @param {number | string} moduleId
 * @param {{ title: string }} payload
 * @returns {Promise<import('./types.js').InstructorModule>}
 */
export async function updateModule(moduleId, payload) {
  const response = await apiClient.put(`/instructor/modules/${moduleId}`, payload);
  return response.data;
}

/**
 * Delete a module.
 * @param {number | string} moduleId
 * @returns {Promise<void>}
 */
export async function deleteModule(moduleId) {
  await apiClient.delete(`/instructor/modules/${moduleId}`);
}

/**
 * Move a module up or down.
 * @param {number | string} moduleId
 * @param {import('./types.js').MoveDirection} direction
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function moveModule(moduleId, direction) {
  const response = await apiClient.post(`/instructor/modules/${moduleId}/move`, { direction });
  return response.data;
}

/**
 * Create a lesson inside a module.
 * @param {number | string} moduleId
 * @param {{ title: string, type: import('./types.js').LessonType, videoUrl?: string | null, content?: string | null, externalUrl?: string | null, durationMinutes?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorLesson>}
 */
export async function createLesson(moduleId, payload) {
  const response = await apiClient.post(`/instructor/modules/${moduleId}/lessons`, payload);
  return response.data;
}

/**
 * Update a lesson.
 * @param {number | string} lessonId
 * @param {{ title: string, type: import('./types.js').LessonType, videoUrl?: string | null, content?: string | null, externalUrl?: string | null, durationMinutes?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorLesson>}
 */
export async function updateLesson(lessonId, payload) {
  const response = await apiClient.put(`/instructor/lessons/${lessonId}`, payload);
  return response.data;
}

/**
 * Delete a lesson.
 * @param {number | string} lessonId
 * @returns {Promise<void>}
 */
export async function deleteLesson(lessonId) {
  await apiClient.delete(`/instructor/lessons/${lessonId}`);
}

/**
 * Move a lesson up or down within its module.
 * @param {number | string} lessonId
 * @param {import('./types.js').MoveDirection} direction
 * @returns {Promise<import('./types.js').InstructorCourseDetail>}
 */
export async function moveLesson(lessonId, direction) {
  const response = await apiClient.post(`/instructor/lessons/${lessonId}/move`, { direction });
  return response.data;
}

/**
 * List enrolled students and completion progress for a course.
 * @param {number | string} courseId
 * @param {{ page?: number, pageSize?: number }} [params]
 * @returns {Promise<import('./types.js').PagedResult>}
 */
export async function getCourseStudents(courseId, params = {}) {
  const clean = {};
  if (params.page) clean.page = params.page;
  if (params.pageSize) clean.pageSize = params.pageSize;
  const response = await apiClient.get(`/instructor/courses/${courseId}/students`, {
    params: clean,
  });
  return response.data;
}

/**
 * List quizzes for an instructor course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').InstructorQuizSummary[]>}
 */
export async function getCourseQuizzes(courseId) {
  const response = await apiClient.get(`/instructor/courses/${courseId}/quizzes`);
  return response.data;
}

/**
 * Create a quiz inside a course.
 * @param {number | string} courseId
 * @param {{ title: string, description?: string | null, moduleId?: number | null, passingScorePercent: number, maxAttempts?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorQuizDetail>}
 */
export async function createQuiz(courseId, payload) {
  const response = await apiClient.post(`/instructor/courses/${courseId}/quizzes`, payload);
  return response.data;
}

/**
 * Fetch quiz builder detail including questions.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').InstructorQuizDetail>}
 */
export async function getQuizDetail(quizId) {
  const response = await apiClient.get(`/instructor/quizzes/${quizId}`);
  return response.data;
}

/**
 * Update quiz metadata.
 * @param {number | string} quizId
 * @param {{ title: string, description?: string | null, moduleId?: number | null, passingScorePercent: number, maxAttempts?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorQuizDetail>}
 */
export async function updateQuiz(quizId, payload) {
  const response = await apiClient.put(`/instructor/quizzes/${quizId}`, payload);
  return response.data;
}

/**
 * Delete a quiz with zero student attempts.
 * @param {number | string} quizId
 * @returns {Promise<void>}
 */
export async function deleteQuiz(quizId) {
  await apiClient.delete(`/instructor/quizzes/${quizId}`);
}

/**
 * Publish a quiz.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').InstructorQuizDetail>}
 */
export async function publishQuiz(quizId) {
  const response = await apiClient.post(`/instructor/quizzes/${quizId}/publish`);
  return response.data;
}

/**
 * Unpublish a quiz.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').InstructorQuizDetail>}
 */
export async function unpublishQuiz(quizId) {
  const response = await apiClient.post(`/instructor/quizzes/${quizId}/unpublish`);
  return response.data;
}

/**
 * List student best scores for a quiz.
 * @param {number | string} quizId
 * @returns {Promise<import('./types.js').InstructorQuizResultRow[]>}
 */
export async function getQuizResults(quizId) {
  const response = await apiClient.get(`/instructor/quizzes/${quizId}/results`);
  return response.data;
}

/**
 * Add a question to a quiz.
 * @param {number | string} quizId
 * @param {{ text: string, type: import('./types.js').QuestionType, points: number, options: Array<{ text: string, isCorrect: boolean }> }} payload
 * @returns {Promise<import('./types.js').AdminQuestion>}
 */
export async function createQuestion(quizId, payload) {
  const response = await apiClient.post(`/instructor/quizzes/${quizId}/questions`, payload);
  return response.data;
}

/**
 * Update a quiz question.
 * @param {number | string} questionId
 * @param {{ text: string, type: import('./types.js').QuestionType, points: number, options: Array<{ text: string, isCorrect: boolean }> }} payload
 * @returns {Promise<import('./types.js').AdminQuestion>}
 */
export async function updateQuestion(questionId, payload) {
  const response = await apiClient.put(`/instructor/questions/${questionId}`, payload);
  return response.data;
}

/**
 * Delete a quiz question.
 * @param {number | string} questionId
 * @returns {Promise<void>}
 */
export async function deleteQuestion(questionId) {
  await apiClient.delete(`/instructor/questions/${questionId}`);
}

/**
 * List assignments for an instructor course.
 * @param {number | string} courseId
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary[]>}
 */
export async function getCourseAssignments(courseId) {
  const response = await apiClient.get(`/instructor/courses/${courseId}/assignments`);
  return response.data;
}

/**
 * Create an assignment in a course.
 * @param {number | string} courseId
 * @param {{ title: string, instructions: string, dueDate?: string | null, maxScore: number, moduleId?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary>}
 */
export async function createAssignment(courseId, payload) {
  const response = await apiClient.post(`/instructor/courses/${courseId}/assignments`, payload);
  return response.data;
}

/**
 * Fetch assignment detail for an instructor.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary>}
 */
export async function getAssignmentDetail(assignmentId) {
  const response = await apiClient.get(`/instructor/assignments/${assignmentId}`);
  return response.data;
}

/**
 * Update an assignment.
 * @param {number | string} assignmentId
 * @param {{ title: string, instructions: string, dueDate?: string | null, maxScore: number, moduleId?: number | null }} payload
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary>}
 */
export async function updateAssignment(assignmentId, payload) {
  const response = await apiClient.put(`/instructor/assignments/${assignmentId}`, payload);
  return response.data;
}

/**
 * Delete an assignment with zero submissions.
 * @param {number | string} assignmentId
 * @returns {Promise<void>}
 */
export async function deleteAssignment(assignmentId) {
  await apiClient.delete(`/instructor/assignments/${assignmentId}`);
}

/**
 * Publish an assignment.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary>}
 */
export async function publishAssignment(assignmentId) {
  const response = await apiClient.post(`/instructor/assignments/${assignmentId}/publish`);
  return response.data;
}

/**
 * Unpublish an assignment.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').InstructorAssignmentSummary>}
 */
export async function unpublishAssignment(assignmentId) {
  const response = await apiClient.post(`/instructor/assignments/${assignmentId}/unpublish`);
  return response.data;
}

/**
 * List student submissions for an assignment.
 * @param {number | string} assignmentId
 * @returns {Promise<import('./types.js').InstructorSubmissionRow[]>}
 */
export async function getAssignmentSubmissions(assignmentId) {
  const response = await apiClient.get(`/instructor/assignments/${assignmentId}/submissions`);
  return response.data;
}

/**
 * Grade or update grade for a student submission.
 * @param {number | string} submissionId
 * @param {{ score: number, feedback?: string | null }} payload
 * @returns {Promise<import('./types.js').InstructorSubmissionRow>}
 */
export async function gradeSubmission(submissionId, payload) {
  const response = await apiClient.put(`/instructor/submissions/${submissionId}/grade`, payload);
  return response.data;
}
