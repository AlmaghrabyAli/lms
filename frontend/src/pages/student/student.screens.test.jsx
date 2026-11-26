import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client.js';
import { ToastProvider } from '../../components/ui/Toast.jsx';
import { ROLES } from '../../constants/roles.js';
import { AuthContext } from '../../context/authContextValue.js';
import { createTestQueryClient, makeAuthValue } from '../../test/testUtils.jsx';
import { AssignmentPage } from './AssignmentPage.jsx';
import { GradesPage } from './GradesPage.jsx';
import { MyLearningPage } from './MyLearningPage.jsx';
import { PlayerPage } from './PlayerPage.jsx';
import { QuizPage } from './QuizPage.jsx';
import { QuizResultPage } from './QuizResultPage.jsx';

const originalAdapter = apiClient.defaults.adapter;

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  vi.restoreAllMocks();
});

function installAdapter(handler) {
  const calls = [];
  apiClient.defaults.adapter = vi.fn(async (config) => {
    const method = (config.method || 'get').toUpperCase();
    const data = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    calls.push({ method, url: config.url, params: config.params, data });
    const res = await handler({ method, url: config.url, params: config.params, data });
    if (res && res.__error) {
      const err = new Error(res.title || 'Request failed');
      err.response = {
        status: res.status,
        data: { status: res.status, title: res.title, detail: res.detail, errors: res.errors },
      };
      err.isAxiosError = true;
      throw err;
    }
    return { data: res, status: 200, statusText: 'OK', headers: {}, config };
  });
  return calls;
}

const studentAuth = makeAuthValue({
  user: { id: 10, fullName: 'Lina Tariq', email: 'lina@darsly.local', role: ROLES.STUDENT },
});

function renderStudent(ui, { route = '/', path = '*', authValue = studentAuth } = {}) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path={path} element={ui} />
              <Route
                path="/quizzes/:quizId/result/:attemptId"
                element={<div>Quiz Result View</div>}
              />
              <Route path="/quizzes/:quizId" element={<div>Quiz Intro View</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Student screens', () => {
  describe('MyLearningPage', () => {
    it('shows loading, empty, error+retry, and full dashboard states', async () => {
      const user = userEvent.setup();
      let mode = 'error';

      installAdapter(({ url }) => {
        if (url === '/me/dashboard') {
          if (mode === 'error') return { __error: true, status: 500, title: 'Server failure' };
          if (mode === 'empty') {
            return {
              enrolledCount: 0,
              completedCount: 0,
              inProgressCount: 0,
              completedLessonsCount: 0,
              continueLearning: null,
              enrollments: [],
              upcomingAssignments: [],
              recentQuizResults: [],
            };
          }
          return {
            enrolledCount: 2,
            completedCount: 1,
            inProgressCount: 1,
            completedLessonsCount: 4,
            continueLearning: {
              courseId: 1,
              courseTitle: 'JS Essentials',
              slug: 'js-essentials',
              nextLessonId: 12,
              nextLessonTitle: 'Async Await',
              progressPercent: 50,
            },
            enrollments: [
              {
                id: 1,
                courseId: 1,
                title: 'JS Essentials',
                slug: 'js-essentials',
                thumbnailUrl: null,
                level: 'Beginner',
                category: 'Programming',
                instructorName: 'Omar',
                enrolledAt: '2026-01-01T00:00:00',
                completedAt: null,
                completedLessons: 2,
                totalLessons: 4,
                progressPercent: 50,
                isAvailable: true,
              },
            ],
            upcomingAssignments: [
              {
                assignmentId: 30,
                courseId: 1,
                courseTitle: 'JS Essentials',
                title: 'DOM Project',
                dueDate: '2020-01-01T00:00:00',
              },
            ],
            recentQuizResults: [
              {
                attemptId: 88,
                quizId: 5,
                quizTitle: 'JS Basics',
                courseId: 1,
                courseTitle: 'JS Essentials',
                scorePercent: 90,
                passed: true,
                submittedAt: '2026-02-01T12:00:00',
              },
            ],
          };
        }
        return [
          {
            id: 1,
            courseId: 1,
            title: 'JS Essentials',
            slug: 'js-essentials',
            level: 'Beginner',
            category: 'Programming',
            instructorName: 'Omar',
            completedLessons: 2,
            totalLessons: 4,
            progressPercent: 50,
            isAvailable: true,
          },
          {
            id: 2,
            courseId: 2,
            title: 'CSS Mastery',
            slug: 'css-mastery',
            level: 'Intermediate',
            category: 'Web',
            instructorName: 'Nora',
            completedLessons: 4,
            totalLessons: 4,
            progressPercent: 100,
            isAvailable: true,
          },
        ];
      });

      renderStudent(<MyLearningPage />);
      expect(await screen.findByText('Could not load your dashboard')).toBeInTheDocument();

      mode = 'empty';
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      expect(await screen.findByText('You haven’t enrolled in any course yet')).toBeInTheDocument();

      mode = 'data';
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <AuthContext.Provider value={studentAuth}>
              <MemoryRouter>
                <MyLearningPage />
              </MemoryRouter>
            </AuthContext.Provider>
          </ToastProvider>
        </QueryClientProvider>,
      );

      expect(await screen.findByText('Up next: Async Await')).toBeInTheDocument();
      expect(screen.getByText('DOM Project')).toBeInTheDocument();
      expect(screen.getByText('90%')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Show all courses' }));
      expect(await screen.findByText('CSS Mastery')).toBeInTheDocument();
    });
  });

  describe('PlayerPage', () => {
    it('renders lesson and toggles completion state with progress update', async () => {
      const user = userEvent.setup();
      let completed = false;

      installAdapter(({ method, url }) => {
        if (url === '/courses/1/learn') {
          return {
            courseId: 1,
            title: 'Web Dev',
            slug: 'web-dev',
            progressPercent: completed ? 100 : 0,
            completedLessons: completed ? 1 : 0,
            totalLessons: 1,
            enrollmentCompletedAt: null,
            modules: [
              {
                id: 10,
                title: 'Module 1',
                orderIndex: 1,
                lessons: [
                  {
                    id: 101,
                    title: 'Welcome',
                    type: 'Text',
                    durationMinutes: 5,
                    orderIndex: 1,
                    isCompleted: completed,
                  },
                ],
              },
            ],
          };
        }
        if (url === '/courses/1/quizzes') return [];
        if (url === '/courses/1/assignments') return [];
        if (url === '/lessons/101') {
          return {
            id: 101,
            courseId: 1,
            moduleId: 10,
            title: 'Welcome',
            type: 'Text',
            content: 'Hello Darsly learners',
            videoUrl: null,
            externalUrl: null,
            durationMinutes: 5,
            orderIndex: 1,
            isCompleted: completed,
            previousLessonId: null,
            nextLessonId: null,
          };
        }
        if (method === 'POST' && url === '/lessons/101/complete') {
          completed = true;
          return {
            courseId: 1,
            lessonId: 101,
            isLessonCompleted: true,
            completedLessons: 1,
            totalLessons: 1,
            progressPercent: 100,
            courseCompleted: true,
            enrollmentCompletedAt: '2026-02-01T10:00:00',
          };
        }
        if (method === 'DELETE' && url === '/lessons/101/complete') {
          completed = false;
          return {
            courseId: 1,
            lessonId: 101,
            isLessonCompleted: false,
            completedLessons: 0,
            totalLessons: 1,
            progressPercent: 0,
            courseCompleted: false,
            enrollmentCompletedAt: null,
          };
        }
        return {};
      });

      renderStudent(<PlayerPage />, {
        route: '/learn/1/lessons/101',
        path: '/learn/:courseId/lessons/:lessonId',
      });

      expect(await screen.findByRole('heading', { name: 'Welcome' })).toBeInTheDocument();
      const markBtns = screen.getAllByRole('button', { name: 'Mark as complete' });
      await user.click(markBtns[0]);

      expect(await screen.findByText(/You've completed this course/i)).toBeInTheDocument();
      expect(screen.getByText('100% · 1 / 1 lessons')).toBeInTheDocument();
    });

    it('handles invalid numeric URL params cleanly', () => {
      renderStudent(<PlayerPage />, {
        route: '/learn/abc/lessons/1',
        path: '/learn/:courseId/lessons/:lessonId',
      });
      expect(screen.getByText('Invalid course or lesson link')).toBeInTheDocument();
    });
  });

  describe('QuizPage & QuizResultPage', () => {
    it('starts a quiz attempt, selects option, and submits to QuizResultPage', async () => {
      const user = userEvent.setup();
      const calls = installAdapter(({ method, url }) => {
        if (url === '/quizzes/5') {
          return {
            id: 5,
            courseId: 1,
            title: 'HTML Quiz',
            description: 'Basics',
            questionCount: 1,
            totalPoints: 10,
            passingScorePercent: 60,
            maxAttempts: 3,
            attemptsUsed: 0,
            attemptsLeft: 3,
            bestScorePercent: null,
            passed: false,
            inProgressAttemptId: null,
          };
        }
        if (url === '/courses/1/learn') return { courseId: 1, title: 'Web Dev' };
        if (url === '/quizzes/5/my-attempts') return { quizId: 5, attempts: [] };
        if (method === 'POST' && url === '/quizzes/5/attempts') {
          return {
            attemptId: 44,
            quizId: 5,
            title: 'HTML Quiz',
            passingScorePercent: 60,
            totalPoints: 10,
            startedAt: '2026-02-01T10:00:00',
            resumed: false,
            questions: [
              {
                id: 901,
                text: 'What does HTML stand for?',
                type: 'SingleChoice',
                points: 10,
                orderIndex: 1,
                options: [
                  { id: 1, text: 'HyperText Markup Language' },
                  { id: 2, text: 'Home Tool Markup Language' },
                ],
              },
            ],
          };
        }
        if (method === 'POST' && url === '/attempts/44/submit') {
          return {
            attemptId: 44,
            quizId: 5,
            quizTitle: 'HTML Quiz',
            courseId: 1,
            startedAt: '2026-02-01T10:00:00',
            submittedAt: '2026-02-01T10:05:00',
            scorePercent: 100,
            passed: true,
            passingScorePercent: 60,
            earnedPoints: 10,
            totalPoints: 10,
            questions: [],
          };
        }
        return {};
      });

      renderStudent(<QuizPage />, { route: '/quizzes/5', path: '/quizzes/:quizId' });
      await user.click(await screen.findByRole('button', { name: 'Start quiz' }));

      await user.click(await screen.findByLabelText('HyperText Markup Language'));
      await user.click(screen.getByRole('button', { name: 'Submit quiz' }));

      expect(await screen.findByText('Quiz Result View')).toBeInTheDocument();
      const submitCall = calls.find((c) => c.url === '/attempts/44/submit');
      expect(submitCall.data).toEqual({
        answers: [{ questionId: 901, selectedOptionIds: [1] }],
      });
    });

    it('renders QuizResultPage and redirects if attempt is not submitted yet (409)', async () => {
      installAdapter(({ url }) => {
        if (url === '/attempts/77') {
          return { __error: true, status: 409, title: 'Attempt not submitted yet' };
        }
        return { id: 5, courseId: 1, title: 'HTML Quiz', attemptsLeft: 1 };
      });

      renderStudent(<QuizResultPage />, {
        route: '/quizzes/5/result/77',
        path: '/quizzes/:quizId/result/:attemptId',
      });
      expect(await screen.findByText('Quiz Intro View')).toBeInTheDocument();
    });
  });

  describe('AssignmentPage & GradesPage', () => {
    it('submits student assignment work and supports editing before grading', async () => {
      const user = userEvent.setup();
      let submission = null;

      installAdapter(({ method, url, data }) => {
        if (url === '/assignments/8') {
          return {
            id: 8,
            courseId: 1,
            title: 'Portfolio Page',
            instructions: 'Deploy a portfolio.',
            moduleId: null,
            dueDate: null,
            maxScore: 100,
            status: submission ? 'Submitted' : 'NotSubmitted',
            mySubmission: submission,
          };
        }
        if (url === '/courses/1/learn') return { courseId: 1, title: 'Web Dev' };
        if (method === 'POST' && url === '/assignments/8/submission') {
          submission = {
            id: 201,
            textContent: data.textContent,
            linkUrl: data.linkUrl,
            submittedAt: '2026-02-02T12:00:00',
            isLate: false,
            score: null,
            maxScore: 100,
            feedback: null,
            gradedAt: null,
          };
          return submission;
        }
        return {};
      });

      renderStudent(<AssignmentPage />, {
        route: '/assignments/8',
        path: '/assignments/:assignmentId',
      });

      await user.type(await screen.findByLabelText(/Written answer/i), 'Here is my solution');
      await user.click(screen.getByRole('button', { name: 'Submit assignment' }));

      expect(await screen.findByText('Here is my solution')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Edit submission' }));
      expect(await screen.findByRole('button', { name: 'Resubmit' })).toBeInTheDocument();
    });

    it('renders GradesPage assignments and quizzes tabs and opens feedback modal', async () => {
      const user = userEvent.setup();
      installAdapter(() => ({
        assignments: [
          {
            submissionId: 11,
            assignmentId: 8,
            courseId: 1,
            courseTitle: 'Web Dev',
            assignmentTitle: 'Portfolio Page',
            maxScore: 100,
            score: 94,
            feedback: 'Clean semantic markup and accessible controls.',
            submittedAt: '2026-02-01T10:00:00',
            isLate: false,
            gradedAt: '2026-02-02T10:00:00',
          },
        ],
        quizzes: [
          {
            quizId: 5,
            courseId: 1,
            courseTitle: 'Web Dev',
            quizTitle: 'HTML Quiz',
            attemptsUsed: 1,
            bestScorePercent: 100,
            passed: true,
            lastSubmittedAt: '2026-02-01T11:00:00',
          },
        ],
      }));

      renderStudent(<GradesPage />, { route: '/my-grades', path: '/my-grades' });

      expect((await screen.findAllByText('Portfolio Page')).length).toBeGreaterThan(0);
      await user.click(
        screen.getAllByRole('button', { name: 'View feedback for Portfolio Page' })[0],
      );
      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      await waitFor(() => {
        expect(
          screen.getAllByText('Clean semantic markup and accessible controls.').length,
        ).toBeGreaterThan(0);
      });
      await user.click(screen.getByRole('button', { name: 'Close' }));

      await user.click(screen.getByRole('tab', { name: /Quizzes/i }));
      expect((await screen.findAllByText('HTML Quiz')).length).toBeGreaterThan(0);
    });
  });
});
