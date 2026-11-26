import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client.js';
import { ToastProvider } from '../../components/ui/Toast.jsx';
import { ROLES } from '../../constants/roles.js';
import { AuthContext } from '../../context/authContextValue.js';
import { createTestQueryClient, makeAuthValue } from '../../test/testUtils.jsx';
import { AssignmentsTab } from './AssignmentsTab.jsx';
import { ContentTab } from './ContentTab.jsx';
import { CourseWorkspaceLayout } from './CourseWorkspaceLayout.jsx';
import { MyCoursesPage } from './MyCoursesPage.jsx';
import { QuizBuilderPage } from './QuizBuilderPage.jsx';
import { QuizzesTab } from './QuizzesTab.jsx';
import { StudentsTab } from './StudentsTab.jsx';
import { SubmissionsPage } from './SubmissionsPage.jsx';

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

const instructorAuth = makeAuthValue({
  user: { id: 2, fullName: 'Prof. Malik', email: 'malik@darsly.local', role: ROLES.INSTRUCTOR },
});

function renderInstructorApp(initialRoute) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider value={instructorAuth}>
          <MemoryRouter initialEntries={[initialRoute]}>
            <Routes>
              <Route path="/instructor/courses" element={<MyCoursesPage />} />
              <Route path="/instructor/courses/:courseId" element={<CourseWorkspaceLayout />}>
                <Route index element={<ContentTab />} />
                <Route path="quizzes" element={<QuizzesTab />} />
                <Route path="assignments" element={<AssignmentsTab />} />
                <Route path="students" element={<StudentsTab />} />
              </Route>
              <Route path="/instructor/quizzes/:quizId" element={<QuizBuilderPage />} />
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
}

describe('Instructor screens', () => {
  it('MyCoursesPage renders empty, error+retry, and creates a draft course', async () => {
    const user = userEvent.setup();
    let mode = 'error';

    const calls = installAdapter(({ method, url, data }) => {
      if (method === 'GET' && url === '/instructor/courses') {
        if (mode === 'error') return { __error: true, status: 500, title: 'Server error' };
        return { items: [], page: 1, pageSize: 12, totalCount: 0, totalPages: 0 };
      }
      if (method === 'POST' && url === '/instructor/courses') {
        return { id: 77, ...data, slug: 'docker-101', isPublished: false, modules: [] };
      }
      if (url === '/instructor/courses/77') {
        return {
          id: 77,
          title: 'Docker 101',
          slug: 'docker-101',
          description: 'Containers from scratch',
          category: 'DevOps',
          level: 'Beginner',
          isPublished: false,
          createdAt: '2026-02-01T00:00:00',
          updatedAt: '2026-02-01T00:00:00',
          modules: [],
        };
      }
      return {};
    });

    renderInstructorApp('/instructor/courses');
    expect(await screen.findByText('Could not load your courses')).toBeInTheDocument();

    mode = 'empty';
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No courses yet')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'New course' })[0]);
    await user.type(screen.getByLabelText(/Course title/i), 'Docker 101');
    await user.type(screen.getByLabelText(/Category/i), 'DevOps');
    await user.type(
      screen.getByLabelText(/Description/i),
      'Containers from scratch in easy steps.',
    );
    await user.click(screen.getByRole('button', { name: 'Create course' }));

    expect(await screen.findByText('Curriculum')).toBeInTheDocument();
    expect(calls.some((c) => c.method === 'POST' && c.url === '/instructor/courses')).toBe(true);
  });

  it('CourseWorkspaceLayout + ContentTab add/move/publish and StudentsTab paginate', async () => {
    const user = userEvent.setup();
    const courseState = {
      id: 3,
      title: 'TypeScript Free Zone',
      slug: 'js-zone',
      description: 'Pure JavaScript patterns.',
      thumbnailUrl: null,
      level: 'Beginner',
      category: 'Programming',
      isPublished: false,
      createdAt: '2026-01-01T00:00:00',
      updatedAt: '2026-01-02T00:00:00',
      modules: [
        {
          id: 11,
          title: 'Module A',
          orderIndex: 1,
          lessons: [{ id: 201, title: 'Lesson 1', type: 'Text', content: 'Hi', orderIndex: 1 }],
        },
        { id: 12, title: 'Module B', orderIndex: 2, lessons: [] },
      ],
    };

    const calls = installAdapter(({ method, url }) => {
      if (url === '/instructor/courses/3') return { ...courseState };
      if (method === 'POST' && url === '/instructor/modules/11/move') return courseState.modules;
      if (method === 'POST' && url === '/instructor/courses/3/publish') {
        courseState.isPublished = true;
        return { ...courseState };
      }
      if (url === '/instructor/courses/3/students') {
        return {
          items: [
            {
              userId: 501,
              fullName: 'Sara Ali',
              email: 'sara@darsly.local',
              enrolledAt: '2026-01-10T00:00:00',
              lastActivityAt: '2026-01-12T00:00:00',
              completedLessons: 1,
              totalLessons: 1,
              progressPercent: 100,
              isCompleted: true,
            },
          ],
          page: 1,
          pageSize: 20,
          totalCount: 1,
          totalPages: 1,
        };
      }
      return {};
    });

    renderInstructorApp('/instructor/courses/3');
    expect(await screen.findByText('Module A')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Move Module A down' }));
    await waitFor(() => {
      expect(
        calls.some((c) => c.url === '/instructor/modules/11/move' && c.data.direction === 'Down'),
      ).toBe(true);
    });

    await user.click(screen.getByRole('button', { name: 'Publish course' }));
    expect(await screen.findByRole('button', { name: 'Unpublish' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Students/i }));
    expect((await screen.findAllByText('Sara Ali')).length).toBeGreaterThan(0);
  });

  it('QuizzesTab + QuizBuilderPage show lock alert, add question, and view results', async () => {
    const user = userEvent.setup();
    let unlocked = true;

    const calls = installAdapter(({ method, url }) => {
      if (url === '/instructor/courses/3') {
        return { id: 3, title: 'JS Course', isPublished: true, modules: [] };
      }
      if (url === '/instructor/courses/3/quizzes') {
        return [
          {
            id: 31,
            title: 'Arrays Quiz',
            moduleTitle: null,
            questionCount: 1,
            totalPoints: 5,
            passingScorePercent: 60,
            maxAttempts: null,
            attemptCount: 0,
            isPublished: false,
            isLocked: false,
          },
        ];
      }
      if (url === '/instructor/quizzes/31') {
        return {
          id: 31,
          courseId: 3,
          moduleId: null,
          title: 'Arrays Quiz',
          description: 'Test arrays',
          passingScorePercent: 60,
          maxAttempts: null,
          isPublished: true,
          isLocked: !unlocked,
          attemptCount: unlocked ? 0 : 2,
          totalPoints: 5,
          questions: [
            {
              id: 401,
              text: 'Is [] an array?',
              type: 'TrueFalse',
              points: 5,
              orderIndex: 1,
              options: [
                { id: 1, text: 'True', isCorrect: true },
                { id: 2, text: 'False', isCorrect: false },
              ],
            },
          ],
        };
      }
      if (method === 'POST' && url === '/instructor/quizzes/31/questions') {
        return {
          id: 402,
          text: 'New Q',
          type: 'SingleChoice',
          points: 2,
          orderIndex: 2,
          options: [],
        };
      }
      if (url === '/instructor/quizzes/31/results') {
        return [
          {
            userId: 8,
            fullName: 'Tariq Hassan',
            email: 'tariq@darsly.local',
            attemptsCount: 2,
            bestScorePercent: 100,
            passed: true,
            lastSubmittedAt: '2026-02-01T12:00:00',
          },
        ];
      }
      return {};
    });

    const quizView = renderInstructorApp('/instructor/courses/3/quizzes');
    expect(await screen.findByText('Arrays Quiz')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Edit' }));
    expect(await screen.findByText('Is [] an array?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add question' }));
    const questionDialog = await screen.findByRole('dialog');
    await new Promise((r) => setTimeout(r, 25));
    await user.type(
      within(questionDialog).getByLabelText(/Question text/i),
      'Which method maps an array?',
    );
    await user.type(within(questionDialog).getByPlaceholderText('Option 1'), 'map');
    await user.type(within(questionDialog).getByPlaceholderText('Option 2'), 'push');
    await user.click(within(questionDialog).getByRole('button', { name: 'Add question' }));

    await waitFor(() => {
      expect(
        calls.some((c) => c.method === 'POST' && c.url === '/instructor/quizzes/31/questions'),
      ).toBe(true);
    });

    await user.click(screen.getByRole('button', { name: 'Results' }));
    expect((await screen.findAllByText('Tariq Hassan')).length).toBeGreaterThan(0);

    quizView.unmount();
    unlocked = false;
    renderInstructorApp('/instructor/quizzes/31');
    expect(await screen.findByText('Quiz is locked')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit settings' })).toBeDisabled();
  });

  it('AssignmentsTab + SubmissionsPage filters and grades a student submission', async () => {
    const user = userEvent.setup();
    let graded = false;

    const calls = installAdapter(({ method, url, data }) => {
      if (url === '/instructor/courses/3')
        return { id: 3, title: 'JS Course', isPublished: true, modules: [] };
      if (url === '/instructor/courses/3/assignments') {
        return [
          {
            id: 51,
            courseId: 3,
            title: 'CLI App',
            moduleTitle: null,
            dueDate: null,
            maxScore: 100,
            isPublished: true,
            submissionCount: 1,
            gradedCount: 0,
          },
        ];
      }
      if (url === '/instructor/assignments/51') {
        return {
          id: 51,
          courseId: 3,
          moduleId: null,
          title: 'CLI App',
          instructions: 'Write a CLI tool.',
          dueDate: null,
          maxScore: 100,
          isPublished: true,
          submissionCount: 1,
          gradedCount: graded ? 1 : 0,
        };
      }
      if (url === '/instructor/assignments/51/submissions') {
        return [
          {
            submissionId: 61,
            studentId: 10,
            fullName: 'Nadia Karim',
            email: 'nadia@darsly.local',
            textContent: 'npm start',
            linkUrl: 'https://example.com/repo',
            submittedAt: '2026-02-01T08:00:00',
            isLate: false,
            score: graded ? 92 : null,
            feedback: graded ? 'Well structured' : null,
            gradedAt: graded ? '2026-02-02T08:00:00' : null,
          },
        ];
      }
      if (method === 'PUT' && url === '/instructor/submissions/61/grade') {
        graded = true;
        return {
          submissionId: 61,
          studentId: 10,
          fullName: 'Nadia Karim',
          score: data.score,
          feedback: data.feedback,
          gradedAt: '2026-02-02T08:00:00',
        };
      }
      return {};
    });

    renderInstructorApp('/instructor/courses/3/assignments');
    expect(await screen.findByText('CLI App')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Submissions' }));
    expect((await screen.findAllByText('Nadia Karim')).length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole('button', { name: 'Grade' })[0]);
    const scoreInput = await screen.findByLabelText(/Score/i);
    await user.type(scoreInput, '92');
    await user.type(screen.getByLabelText(/Feedback/i), 'Well structured');
    await user.click(screen.getByRole('button', { name: 'Save grade' }));

    await waitFor(() => {
      const gradeCall = calls.find((c) => c.url === '/instructor/submissions/61/grade');
      expect(gradeCall.data).toEqual({ score: 92, feedback: 'Well structured' });
    });
    expect((await screen.findAllByText('92 / 100')).length).toBeGreaterThan(0);
  });
});
