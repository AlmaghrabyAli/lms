import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../api/client.js';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { ROLES } from '../constants/roles.js';
import { AuthContext } from '../context/authContextValue.js';
import { createTestQueryClient, makeAuthValue } from '../test/testUtils.jsx';
import { queryKeys } from '../utils/query-keys.js';
import { AdminCoursesPage } from './admin/AdminCoursesPage.jsx';
import { MyCoursesPage } from './instructor/MyCoursesPage.jsx';
import { SubmissionsPage } from './instructor/SubmissionsPage.jsx';
import { CourseDetailsPage } from './public/CourseDetailsPage.jsx';
import { AssignmentPage } from './student/AssignmentPage.jsx';
import { PlayerPage } from './student/PlayerPage.jsx';
import { QuizPage } from './student/QuizPage.jsx';

const originalAdapter = apiClient.defaults.adapter;

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  vi.restoreAllMocks();
});

function installAdapter(handler) {
  apiClient.defaults.adapter = vi.fn(async (config) => {
    const method = (config.method || 'get').toUpperCase();
    const data = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const res = await handler({ method, url: config.url, params: config.params, data });
    return { data: res, status: 200, statusText: 'OK', headers: {}, config };
  });
}

describe('React Query cache updates and invalidations', () => {
  it('enroll mutation updates enrollments cache and invalidates dashboard', async () => {
    const user = userEvent.setup();
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    installAdapter(({ method, url }) => {
      if (url === '/courses/intro') {
        return {
          id: 1,
          title: 'Intro',
          slug: 'intro',
          description: 'Desc',
          level: 'Beginner',
          category: 'Dev',
          instructorName: 'Inst',
          moduleCount: 1,
          lessonCount: 1,
          totalDurationMinutes: 5,
          updatedAt: '2026-01-01T00:00:00',
          modules: [],
        };
      }
      if (url === '/me/enrollments') return [];
      if (method === 'POST' && url === '/courses/1/enroll') {
        return {
          id: 10,
          courseId: 1,
          title: 'Intro',
          slug: 'intro',
          progressPercent: 0,
          isAvailable: true,
        };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 1, fullName: 'S', email: 's@test.com', role: ROLES.STUDENT },
            })}
          >
            <MemoryRouter initialEntries={['/courses/intro']}>
              <Routes>
                <Route path="/courses/:slug" element={<CourseDetailsPage />} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    const enrollButtons = await screen.findAllByRole('button', { name: 'Enroll now' });
    await user.click(enrollButtons[0]);

    await waitFor(() => {
      const cached = queryClient.getQueryData(queryKeys.enrollments);
      expect(cached).toHaveLength(1);
      expect(cached[0].courseId).toBe(1);
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard });
    });
  });

  it('lesson toggle updates lesson/learn caches and invalidates enrollments & dashboard', async () => {
    const user = userEvent.setup();
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    installAdapter(({ method, url }) => {
      if (url === '/courses/1/learn') {
        return {
          courseId: 1,
          title: 'Intro',
          progressPercent: 0,
          completedLessons: 0,
          totalLessons: 1,
          modules: [
            {
              id: 1,
              title: 'M1',
              orderIndex: 1,
              lessons: [{ id: 11, title: 'L1', type: 'Text', isCompleted: false }],
            },
          ],
        };
      }
      if (url === '/courses/1/quizzes' || url === '/courses/1/assignments') return [];
      if (url === '/lessons/11') {
        return {
          id: 11,
          courseId: 1,
          moduleId: 1,
          title: 'L1',
          type: 'Text',
          content: 'Body',
          isCompleted: false,
        };
      }
      if (method === 'POST' && url === '/lessons/11/complete') {
        return {
          courseId: 1,
          lessonId: 11,
          isLessonCompleted: true,
          completedLessons: 1,
          totalLessons: 1,
          progressPercent: 100,
          courseCompleted: true,
          enrollmentCompletedAt: '2026-02-01T00:00:00',
        };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 1, fullName: 'S', email: 's@test.com', role: ROLES.STUDENT },
            })}
          >
            <MemoryRouter initialEntries={['/learn/1/lessons/11']}>
              <Routes>
                <Route path="/learn/:courseId/lessons/:lessonId" element={<PlayerPage />} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    const markButtons = await screen.findAllByRole('button', { name: 'Mark as complete' });
    await user.click(markButtons[0]);

    await waitFor(() => {
      expect(queryClient.getQueryData(queryKeys.lesson(11)).isCompleted).toBe(true);
      expect(queryClient.getQueryData(queryKeys.learn(1)).progressPercent).toBe(100);
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.enrollments });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard });
    });
  });

  it('quiz submission seeds attempt cache and invalidates quiz/my-attempts/grades/dashboard', async () => {
    const user = userEvent.setup();
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    installAdapter(({ method, url }) => {
      if (url === '/quizzes/5') {
        return {
          id: 5,
          courseId: 1,
          title: 'Q1',
          questionCount: 1,
          totalPoints: 10,
          passingScorePercent: 60,
          maxAttempts: 2,
          attemptsUsed: 0,
          attemptsLeft: 2,
          bestScorePercent: null,
          passed: false,
          inProgressAttemptId: null,
        };
      }
      if (url === '/courses/1/learn') return { courseId: 1, title: 'Intro' };
      if (url === '/quizzes/5/my-attempts') return { quizId: 5, attempts: [] };
      if (method === 'POST' && url === '/quizzes/5/attempts') {
        return {
          attemptId: 90,
          quizId: 5,
          title: 'Q1',
          questions: [
            {
              id: 1,
              text: 'Pick A',
              type: 'SingleChoice',
              points: 10,
              options: [
                { id: 10, text: 'A' },
                { id: 11, text: 'B' },
              ],
            },
          ],
        };
      }
      if (method === 'POST' && url === '/attempts/90/submit') {
        return {
          attemptId: 90,
          quizId: 5,
          courseId: 1,
          scorePercent: 100,
          passed: true,
          questions: [],
        };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 1, fullName: 'S', email: 's@test.com', role: ROLES.STUDENT },
            })}
          >
            <MemoryRouter initialEntries={['/quizzes/5']}>
              <Routes>
                <Route path="/quizzes/:quizId" element={<QuizPage />} />
                <Route path="/quizzes/:quizId/result/:attemptId" element={<div>Result</div>} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.click(await screen.findByRole('button', { name: 'Start quiz' }));
    await user.click(await screen.findByLabelText('A'));
    await user.click(screen.getByRole('button', { name: 'Submit quiz' }));

    await waitFor(() => {
      expect(queryClient.getQueryData(queryKeys.attempt(90))?.scorePercent).toBe(100);
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.quiz('5') });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.myAttempts('5') });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.quizzes(1) });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.grades });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard });
    });
  });

  it('assignment submission updates assignment cache and invalidates assignments/grades/dashboard', async () => {
    const user = userEvent.setup();
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    installAdapter(({ method, url }) => {
      if (url === '/assignments/8') {
        return {
          id: 8,
          courseId: 1,
          title: 'HW1',
          instructions: 'Do it',
          maxScore: 100,
          status: 'NotSubmitted',
          mySubmission: null,
        };
      }
      if (url === '/courses/1/learn') return { courseId: 1, title: 'Intro' };
      if (method === 'POST' && url === '/assignments/8/submission') {
        return {
          id: 30,
          textContent: 'Done',
          linkUrl: null,
          submittedAt: '2026-02-01T00:00:00',
          isLate: false,
          score: null,
          maxScore: 100,
          feedback: null,
          gradedAt: null,
        };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 1, fullName: 'S', email: 's@test.com', role: ROLES.STUDENT },
            })}
          >
            <MemoryRouter initialEntries={['/assignments/8']}>
              <Routes>
                <Route path="/assignments/:assignmentId" element={<AssignmentPage />} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.type(await screen.findByLabelText(/Written answer/i), 'Done');
    await user.click(screen.getByRole('button', { name: 'Submit assignment' }));

    await waitFor(() => {
      expect(queryClient.getQueryData(queryKeys.assignment('8')).status).toBe('Submitted');
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.assignments(1) });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.grades });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard });
    });
  });

  it('instructor create course, grade submission, and admin unpublish invalidate dependent caches', async () => {
    const user = userEvent.setup();
    const queryClient1 = createTestQueryClient();
    const spy1 = vi.spyOn(queryClient1, 'invalidateQueries');

    installAdapter(({ method, url }) => {
      if (method === 'GET' && url === '/instructor/courses')
        return { items: [], page: 1, pageSize: 12, totalCount: 0, totalPages: 0 };
      if (method === 'POST' && url === '/instructor/courses')
        return { id: 88, title: 'New Course', isPublished: false };
      return {};
    });

    render(
      <QueryClientProvider client={queryClient1}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 2, fullName: 'I', email: 'i@test.com', role: ROLES.INSTRUCTOR },
            })}
          >
            <MemoryRouter initialEntries={['/instructor/courses']}>
              <Routes>
                <Route path="/instructor/courses" element={<MyCoursesPage />} />
                <Route path="/instructor/courses/:courseId" element={<div>Workspace</div>} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.click((await screen.findAllByRole('button', { name: 'New course' }))[0]);
    await user.type(screen.getByLabelText(/Course title/i), 'New Course');
    await user.type(screen.getByLabelText(/Category/i), 'Web');
    await user.type(screen.getByLabelText(/Description/i), 'A valid course description.');
    await user.click(screen.getByRole('button', { name: 'Create course' }));

    await waitFor(() => {
      expect(spy1).toHaveBeenCalledWith({ queryKey: ['instructor-courses'] });
      expect(spy1).toHaveBeenCalledWith({ queryKey: ['courses'] });
    });

    const queryClient2 = createTestQueryClient();
    const spy2 = vi.spyOn(queryClient2, 'invalidateQueries');
    installAdapter(({ method, url }) => {
      if (url === '/instructor/assignments/51')
        return { id: 51, courseId: 3, title: 'A1', maxScore: 100, isPublished: true };
      if (url === '/instructor/courses/3') return { id: 3, title: 'C1', modules: [] };
      if (url === '/instructor/assignments/51/submissions') {
        return [
          {
            submissionId: 61,
            fullName: 'Ali',
            email: 'ali@darsly.local',
            submittedAt: '2026-01-01T00:00:00',
            isLate: false,
            gradedAt: null,
            score: null,
          },
        ];
      }
      if (method === 'PUT' && url === '/instructor/submissions/61/grade') {
        return { submissionId: 61, fullName: 'Ali', score: 85, gradedAt: '2026-01-02T00:00:00' };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient2}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 2, fullName: 'I', email: 'i@test.com', role: ROLES.INSTRUCTOR },
            })}
          >
            <MemoryRouter initialEntries={['/instructor/assignments/51/submissions']}>
              <Routes>
                <Route
                  path="/instructor/assignments/:assignmentId/submissions"
                  element={<SubmissionsPage />}
                />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.click((await screen.findAllByRole('button', { name: 'Grade' }))[0]);
    await user.type(await screen.findByLabelText(/Score/i), '85');
    await user.click(screen.getByRole('button', { name: 'Save grade' }));

    await waitFor(() => {
      expect(spy2).toHaveBeenCalledWith({ queryKey: queryKeys.instructorSubmissions('51') });
      expect(spy2).toHaveBeenCalledWith({ queryKey: queryKeys.instructorAssignment('51') });
      expect(spy2).toHaveBeenCalledWith({ queryKey: queryKeys.instructorAssignments(3) });
      expect(spy2).toHaveBeenCalledWith({ queryKey: queryKeys.grades });
    });

    const queryClient3 = createTestQueryClient();
    const spy3 = vi.spyOn(queryClient3, 'invalidateQueries');
    installAdapter(({ method, url }) => {
      if (url === '/admin/courses') {
        return {
          items: [
            {
              id: 9,
              title: 'Live Course',
              slug: 'live',
              instructorName: 'I',
              category: 'CS',
              level: 'Beginner',
              isPublished: true,
              enrollmentCount: 1,
              lessonCount: 1,
              updatedAt: '2026-01-01T00:00:00',
            },
          ],
          page: 1,
          pageSize: 20,
          totalCount: 1,
          totalPages: 1,
        };
      }
      if (method === 'POST' && url === '/admin/courses/9/unpublish') {
        return { id: 9, title: 'Live Course', isPublished: false };
      }
      return {};
    });

    render(
      <QueryClientProvider client={queryClient3}>
        <ToastProvider>
          <AuthContext.Provider
            value={makeAuthValue({
              user: { id: 1, fullName: 'A', email: 'a@test.com', role: ROLES.ADMIN },
            })}
          >
            <MemoryRouter initialEntries={['/admin/courses']}>
              <Routes>
                <Route path="/admin/courses" element={<AdminCoursesPage />} />
              </Routes>
            </MemoryRouter>
          </AuthContext.Provider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.click((await screen.findAllByRole('button', { name: 'Unpublish' }))[0]);
    await user.click(screen.getByRole('button', { name: 'Unpublish course' }));

    await waitFor(() => {
      expect(spy3).toHaveBeenCalledWith({ queryKey: ['admin-courses'] });
      expect(spy3).toHaveBeenCalledWith({ queryKey: queryKeys.adminStats });
      expect(spy3).toHaveBeenCalledWith({ queryKey: ['courses'] });
      expect(spy3).toHaveBeenCalledWith({ queryKey: queryKeys.enrollments });
      expect(spy3).toHaveBeenCalledWith({ queryKey: queryKeys.dashboard });
    });
  });
});
