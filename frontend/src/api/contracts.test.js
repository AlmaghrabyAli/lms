import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getAdminCourses,
  getAdminStats,
  getAdminUsers,
  unpublishAdminCourse,
  updateUserActive,
  updateUserRole,
} from './admin.api.js';
import {
  getAssignment,
  getCourseAssignments,
  getMySubmission,
  submitAssignment,
} from './assignments.api.js';
import { getMeRequest, loginRequest, registerRequest } from './auth.api.js';
import { apiClient } from './client.js';
import { enrollInCourse, getCategories, getCourseBySlug, getCourses } from './courses.api.js';
import { getHealth } from './health.api.js';
import {
  createAssignment,
  createInstructorCourse,
  createLesson,
  createModule,
  createQuestion,
  createQuiz,
  deleteAssignment,
  deleteInstructorCourse,
  deleteLesson,
  deleteModule,
  deleteQuestion,
  deleteQuiz,
  getAssignmentDetail,
  getAssignmentSubmissions,
  getCourseAssignments as getInstructorCourseAssignments,
  getCourseQuizzes as getInstructorCourseQuizzes,
  getCourseStudents,
  getInstructorCourse,
  getInstructorCourses,
  getQuizDetail,
  getQuizResults,
  gradeSubmission,
  moveLesson,
  moveModule,
  publishAssignment,
  publishInstructorCourse,
  publishQuiz,
  unpublishAssignment,
  unpublishInstructorCourse,
  unpublishQuiz,
  updateAssignment,
  updateInstructorCourse,
  updateLesson,
  updateModule,
  updateQuestion,
  updateQuiz,
} from './instructor.api.js';
import { completeLesson, getCourseLearn, getLesson, uncompleteLesson } from './learning.api.js';
import { getDashboard, getEnrollments, getGrades } from './me.api.js';
import {
  getAttemptResult,
  getCourseQuizzes,
  getMyQuizAttempts,
  getQuiz,
  startQuizAttempt,
  submitQuizAttempt,
} from './quizzes.api.js';

describe('BACKEND.md API contract parity', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  function installRecordingAdapter(data = { ok: true }) {
    const requests = [];
    apiClient.defaults.adapter = vi.fn(async (config) => {
      requests.push({
        method: (config.method || 'get').toUpperCase(),
        url: config.url,
        params: config.params,
        data: typeof config.data === 'string' ? JSON.parse(config.data) : config.data,
      });
      return {
        data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    });
    return requests;
  }

  it('maps health, auth, and public catalog endpoints accurately', async () => {
    const reqs = installRecordingAdapter();

    await getHealth();
    await loginRequest({ email: 'student@lms.local', password: 'pw' });
    await registerRequest({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Password123',
      registerAsInstructor: true,
    });
    await getMeRequest();
    await getCourses({
      search: 'react',
      category: 'Web',
      level: 'Beginner',
      page: 2,
      pageSize: 12,
    });
    await getCategories();
    await getCourseBySlug('intro to/react');

    expect(reqs).toEqual([
      { method: 'GET', url: '/health', params: undefined, data: undefined },
      {
        method: 'POST',
        url: '/auth/login',
        params: undefined,
        data: { email: 'student@lms.local', password: 'pw' },
      },
      {
        method: 'POST',
        url: '/auth/register',
        params: undefined,
        data: {
          fullName: 'Ada Lovelace',
          email: 'ada@example.com',
          password: 'Password123',
          registerAsInstructor: true,
        },
      },
      { method: 'GET', url: '/auth/me', params: undefined, data: undefined },
      {
        method: 'GET',
        url: '/courses',
        params: { search: 'react', category: 'Web', level: 'Beginner', page: 2, pageSize: 12 },
        data: undefined,
      },
      { method: 'GET', url: '/courses/categories', params: undefined, data: undefined },
      { method: 'GET', url: '/courses/intro%20to%2Freact', params: undefined, data: undefined },
    ]);
  });

  it('maps all student learning, quiz, assignment, and me endpoints accurately', async () => {
    const reqs = installRecordingAdapter();

    await enrollInCourse(10);
    await getEnrollments();
    await getDashboard();
    await getGrades();
    await getCourseLearn(10);
    await getLesson(55);
    await completeLesson(55);
    await uncompleteLesson(55);
    await getCourseQuizzes(10);
    await getQuiz(7);
    await startQuizAttempt(7);
    await submitQuizAttempt(99, { answers: [{ questionId: 1, selectedOptionIds: [2] }] });
    await getAttemptResult(99);
    await getMyQuizAttempts(7);
    await getCourseAssignments(10);
    await getAssignment(8);
    await submitAssignment(8, { textContent: 'Done', linkUrl: null });
    await getMySubmission(8);

    expect(reqs).toEqual([
      { method: 'POST', url: '/courses/10/enroll', params: undefined, data: undefined },
      { method: 'GET', url: '/me/enrollments', params: undefined, data: undefined },
      { method: 'GET', url: '/me/dashboard', params: undefined, data: undefined },
      { method: 'GET', url: '/me/grades', params: undefined, data: undefined },
      { method: 'GET', url: '/courses/10/learn', params: undefined, data: undefined },
      { method: 'GET', url: '/lessons/55', params: undefined, data: undefined },
      { method: 'POST', url: '/lessons/55/complete', params: undefined, data: undefined },
      { method: 'DELETE', url: '/lessons/55/complete', params: undefined, data: undefined },
      { method: 'GET', url: '/courses/10/quizzes', params: undefined, data: undefined },
      { method: 'GET', url: '/quizzes/7', params: undefined, data: undefined },
      { method: 'POST', url: '/quizzes/7/attempts', params: undefined, data: undefined },
      {
        method: 'POST',
        url: '/attempts/99/submit',
        params: undefined,
        data: { answers: [{ questionId: 1, selectedOptionIds: [2] }] },
      },
      { method: 'GET', url: '/attempts/99', params: undefined, data: undefined },
      { method: 'GET', url: '/quizzes/7/my-attempts', params: undefined, data: undefined },
      { method: 'GET', url: '/courses/10/assignments', params: undefined, data: undefined },
      { method: 'GET', url: '/assignments/8', params: undefined, data: undefined },
      {
        method: 'POST',
        url: '/assignments/8/submission',
        params: undefined,
        data: { textContent: 'Done', linkUrl: null },
      },
      { method: 'GET', url: '/assignments/8/my-submission', params: undefined, data: undefined },
    ]);
  });

  it('maps all instructor endpoints accurately', async () => {
    const reqs = installRecordingAdapter();

    await getInstructorCourses({ page: 1, pageSize: 12 });
    await createInstructorCourse({
      title: 'Course A',
      description: 'Desc',
      category: 'Dev',
      level: 'Beginner',
      thumbnailUrl: null,
    });
    await getInstructorCourse(3);
    await updateInstructorCourse(3, {
      title: 'Course B',
      description: 'Desc',
      category: 'Dev',
      level: 'Intermediate',
      thumbnailUrl: null,
    });
    await publishInstructorCourse(3);
    await unpublishInstructorCourse(3);
    await deleteInstructorCourse(3);
    await createModule(3, { title: 'Mod 1' });
    await updateModule(11, { title: 'Mod 1b' });
    await deleteModule(11);
    await moveModule(11, 'Up');
    await createLesson(11, {
      title: 'Les 1',
      type: 'Text',
      content: 'Hi',
      videoUrl: null,
      externalUrl: null,
      durationMinutes: 5,
    });
    await updateLesson(21, {
      title: 'Les 1b',
      type: 'Link',
      externalUrl: 'https://example.com',
      videoUrl: null,
      content: null,
      durationMinutes: null,
    });
    await deleteLesson(21);
    await moveLesson(21, 'Down');
    await getCourseStudents(3, { page: 2, pageSize: 20 });
    await getInstructorCourseQuizzes(3);
    await createQuiz(3, { title: 'Q1', passingScorePercent: 60 });
    await getQuizDetail(31);
    await updateQuiz(31, { title: 'Q1b', passingScorePercent: 70 });
    await deleteQuiz(31);
    await publishQuiz(31);
    await unpublishQuiz(31);
    await getQuizResults(31);
    await createQuestion(31, {
      text: 'Q?',
      type: 'SingleChoice',
      points: 1,
      options: [
        { text: 'A', isCorrect: true },
        { text: 'B', isCorrect: false },
      ],
    });
    await updateQuestion(41, {
      text: 'Q2?',
      type: 'TrueFalse',
      points: 2,
      options: [
        { text: 'True', isCorrect: true },
        { text: 'False', isCorrect: false },
      ],
    });
    await deleteQuestion(41);
    await getInstructorCourseAssignments(3);
    await createAssignment(3, { title: 'A1', instructions: 'Build it', maxScore: 100 });
    await getAssignmentDetail(51);
    await updateAssignment(51, { title: 'A1b', instructions: 'Build it', maxScore: 100 });
    await deleteAssignment(51);
    await publishAssignment(51);
    await unpublishAssignment(51);
    await getAssignmentSubmissions(51);
    await gradeSubmission(61, { score: 95, feedback: 'Great' });

    expect(reqs.map((r) => `${r.method} ${r.url}`)).toEqual([
      'GET /instructor/courses',
      'POST /instructor/courses',
      'GET /instructor/courses/3',
      'PUT /instructor/courses/3',
      'POST /instructor/courses/3/publish',
      'POST /instructor/courses/3/unpublish',
      'DELETE /instructor/courses/3',
      'POST /instructor/courses/3/modules',
      'PUT /instructor/modules/11',
      'DELETE /instructor/modules/11',
      'POST /instructor/modules/11/move',
      'POST /instructor/modules/11/lessons',
      'PUT /instructor/lessons/21',
      'DELETE /instructor/lessons/21',
      'POST /instructor/lessons/21/move',
      'GET /instructor/courses/3/students',
      'GET /instructor/courses/3/quizzes',
      'POST /instructor/courses/3/quizzes',
      'GET /instructor/quizzes/31',
      'PUT /instructor/quizzes/31',
      'DELETE /instructor/quizzes/31',
      'POST /instructor/quizzes/31/publish',
      'POST /instructor/quizzes/31/unpublish',
      'GET /instructor/quizzes/31/results',
      'POST /instructor/quizzes/31/questions',
      'PUT /instructor/questions/41',
      'DELETE /instructor/questions/41',
      'GET /instructor/courses/3/assignments',
      'POST /instructor/courses/3/assignments',
      'GET /instructor/assignments/51',
      'PUT /instructor/assignments/51',
      'DELETE /instructor/assignments/51',
      'POST /instructor/assignments/51/publish',
      'POST /instructor/assignments/51/unpublish',
      'GET /instructor/assignments/51/submissions',
      'PUT /instructor/submissions/61/grade',
    ]);
    expect(reqs[10].data).toEqual({ direction: 'Up' });
    expect(reqs[14].data).toEqual({ direction: 'Down' });
    expect(reqs[15].params).toEqual({ page: 2, pageSize: 20 });
    expect(reqs[35].data).toEqual({ score: 95, feedback: 'Great' });
  });

  it('maps all admin endpoints and boolean/string filters accurately', async () => {
    const reqs = installRecordingAdapter();

    await getAdminStats();
    await getAdminUsers({ search: 'ada', role: 'Student', isActive: false, page: 1, pageSize: 20 });
    await getAdminUsers({ isActive: '' });
    await updateUserRole(9, 'Instructor');
    await updateUserActive(9, false);
    await getAdminCourses({ search: 'web', status: 'published', page: 2, pageSize: 20 });
    await unpublishAdminCourse(12);

    expect(reqs).toEqual([
      { method: 'GET', url: '/admin/stats', params: undefined, data: undefined },
      {
        method: 'GET',
        url: '/admin/users',
        params: { search: 'ada', role: 'Student', isActive: false, page: 1, pageSize: 20 },
        data: undefined,
      },
      { method: 'GET', url: '/admin/users', params: {}, data: undefined },
      {
        method: 'PUT',
        url: '/admin/users/9/role',
        params: undefined,
        data: { role: 'Instructor' },
      },
      { method: 'PUT', url: '/admin/users/9/active', params: undefined, data: { isActive: false } },
      {
        method: 'GET',
        url: '/admin/courses',
        params: { search: 'web', status: 'published', page: 2, pageSize: 20 },
        data: undefined,
      },
      { method: 'POST', url: '/admin/courses/12/unpublish', params: undefined, data: undefined },
    ]);
  });
});
