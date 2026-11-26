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
import { CatalogPage } from './CatalogPage.jsx';
import { CourseDetailsPage } from './CourseDetailsPage.jsx';
import { LoginPage } from './LoginPage.jsx';
import { RegisterPage } from './RegisterPage.jsx';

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
    const res = await handler({ method, url: config.url, params: config.params, data, config });
    if (res && res.__error) {
      const err = new Error(res.title || 'Request failed');
      err.response = {
        status: res.status,
        data: { status: res.status, title: res.title, detail: res.detail, errors: res.errors },
      };
      err.isAxiosError = true;
      throw err;
    }
    return {
      data: res,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  });
  return calls;
}

function renderPublicRoute(element, { route = '/', path = '*', authValue = makeAuthValue() } = {}) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path={path} element={element} />
              <Route path="/student" element={<div>Student Home</div>} />
              <Route path="/instructor/courses" element={<div>Instructor Home</div>} />
              <Route path="/learn/:courseId" element={<div>Player Target</div>} />
              <Route path="/" element={<div>Catalog Home</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Public screens (Catalog, CourseDetails, Login, Register)', () => {
  describe('CatalogPage', () => {
    it('shows loading skeletons while fetching courses', () => {
      apiClient.defaults.adapter = vi.fn(() => new Promise(() => {}));
      const { container } = renderPublicRoute(<CatalogPage />, { route: '/', path: '/' });
      expect(screen.getByRole('heading', { name: /learn new skills/i })).toBeInTheDocument();
      expect(container.querySelectorAll('.skeleton-shimmer').length).toBeGreaterThan(0);
    });

    it('renders empty state when catalog has zero courses', async () => {
      installAdapter(({ url }) => {
        if (url === '/courses/categories') return [];
        return { items: [], page: 1, pageSize: 12, totalCount: 0, totalPages: 0 };
      });

      renderPublicRoute(<CatalogPage />, { route: '/', path: '/' });
      expect(await screen.findByText('No courses available yet')).toBeInTheDocument();
    });

    it('renders error state and retries successfully', async () => {
      const user = userEvent.setup();
      let failCourses = true;
      installAdapter(({ url }) => {
        if (url === '/courses/categories') return ['Web Development'];
        if (failCourses)
          return { __error: true, status: 500, title: 'An unexpected error occurred' };
        return {
          items: [
            {
              id: 1,
              title: 'Web Basics',
              slug: 'web-basics',
              description: 'Learn HTML and CSS',
              thumbnailUrl: null,
              level: 'Beginner',
              category: 'Web Development',
              instructorName: 'Jane Doe',
              moduleCount: 2,
              lessonCount: 5,
              totalDurationMinutes: 45,
            },
          ],
          page: 1,
          pageSize: 12,
          totalCount: 1,
          totalPages: 1,
        };
      });

      renderPublicRoute(<CatalogPage />, { route: '/', path: '/' });
      expect(await screen.findByText('Could not load courses')).toBeInTheDocument();

      failCourses = false;
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      expect(await screen.findByText('Web Basics')).toBeInTheDocument();
      expect(screen.getByText('1 course')).toBeInTheDocument();
    });

    it('filters courses via search, category, level, and clears filters', async () => {
      const user = userEvent.setup();
      const calls = installAdapter(({ url }) => {
        if (url === '/courses/categories') return ['Programming', 'Web Development'];
        return {
          items: [
            {
              id: 2,
              title: 'Python Pro',
              slug: 'python-pro',
              description: 'Automate tasks',
              thumbnailUrl: null,
              level: 'Intermediate',
              category: 'Programming',
              instructorName: 'Sam Lee',
              moduleCount: 3,
              lessonCount: 9,
              totalDurationMinutes: 90,
            },
          ],
          page: 1,
          pageSize: 12,
          totalCount: 1,
          totalPages: 1,
        };
      });

      renderPublicRoute(<CatalogPage />, { route: '/', path: '/' });
      await screen.findByText('Python Pro');

      await user.type(screen.getByRole('searchbox', { name: 'Search courses' }), 'python');
      await user.click(screen.getByRole('button', { name: 'Search' }));

      await waitFor(() => {
        const last = calls.filter((c) => c.url === '/courses').pop();
        expect(last.params.search).toBe('python');
      });

      await user.selectOptions(screen.getByLabelText('Filter by category'), 'Programming');
      await user.click(screen.getByRole('button', { name: 'Intermediate' }));

      await waitFor(() => {
        const last = calls.filter((c) => c.url === '/courses').pop();
        expect(last.params.category).toBe('Programming');
        expect(last.params.level).toBe('Intermediate');
      });

      await user.click(screen.getByRole('button', { name: 'Clear filters' }));
      await waitFor(() => {
        const last = calls.filter((c) => c.url === '/courses').pop();
        expect(last.params.search).toBeUndefined();
        expect(last.params.category).toBeUndefined();
        expect(last.params.level).toBeUndefined();
      });
    });
  });

  describe('CourseDetailsPage', () => {
    const sampleCourse = {
      id: 10,
      title: 'React Fundamentals',
      slug: 'react-fundamentals',
      description: 'Master components and hooks.',
      thumbnailUrl: null,
      level: 'Beginner',
      category: 'Web Development',
      instructorName: 'Alex Smith',
      createdAt: '2026-01-01T10:00:00',
      updatedAt: '2026-02-01T10:00:00',
      moduleCount: 1,
      lessonCount: 2,
      totalDurationMinutes: 25,
      modules: [
        {
          id: 100,
          title: 'Getting Started',
          orderIndex: 1,
          lessons: [
            { id: 1001, title: 'JSX Intro', type: 'Video', durationMinutes: 10, orderIndex: 1 },
            { id: 1002, title: 'Props Guide', type: 'Text', durationMinutes: 15, orderIndex: 2 },
          ],
        },
      ],
    };

    it('shows 404 state when draft or missing course returns 404', async () => {
      installAdapter(() => ({ __error: true, status: 404, title: 'Course not found' }));
      renderPublicRoute(<CourseDetailsPage />, {
        route: '/courses/unknown-slug',
        path: '/courses/:slug',
      });
      expect(await screen.findByText('Course not found')).toBeInTheDocument();
    });

    it('allows student to enroll and updates CTA to Continue learning', async () => {
      const user = userEvent.setup();
      let enrolled = false;
      installAdapter(({ method, url }) => {
        if (url === '/courses/react-fundamentals') return sampleCourse;
        if (url === '/me/enrollments') {
          return enrolled
            ? [
                {
                  id: 50,
                  courseId: 10,
                  title: 'React Fundamentals',
                  slug: 'react-fundamentals',
                  progressPercent: 0,
                  isAvailable: true,
                },
              ]
            : [];
        }
        if (method === 'POST' && url === '/courses/10/enroll') {
          enrolled = true;
          return {
            id: 50,
            courseId: 10,
            title: 'React Fundamentals',
            slug: 'react-fundamentals',
            progressPercent: 0,
            isAvailable: true,
          };
        }
        return {};
      });

      const authValue = makeAuthValue({
        user: { id: 5, fullName: 'Student User', email: 's@test.com', role: ROLES.STUDENT },
      });
      renderPublicRoute(<CourseDetailsPage />, {
        route: '/courses/react-fundamentals',
        path: '/courses/:slug',
        authValue,
      });

      const enrollButtons = await screen.findAllByRole('button', { name: 'Enroll now' });
      await user.click(enrollButtons[0]);

      const continueLinks = await screen.findAllByRole('link', { name: 'Continue learning' });
      expect(continueLinks[0]).toHaveAttribute('href', '/learn/10');
    });
  });

  describe('LoginPage & RegisterPage', () => {
    it('shows inline error on invalid credentials and navigates on valid login', async () => {
      const user = userEvent.setup();
      const loginMock = vi
        .fn()
        .mockRejectedValueOnce({
          response: { status: 401, data: { title: 'Invalid email or password' } },
        })
        .mockResolvedValueOnce({
          accessToken: 'jwt',
          user: {
            id: 1,
            fullName: 'Instructor',
            email: 'inst@darsly.local',
            role: ROLES.INSTRUCTOR,
          },
        });

      renderPublicRoute(<LoginPage />, {
        route: '/login',
        path: '/login',
        authValue: makeAuthValue({ login: loginMock }),
      });

      await user.type(screen.getByLabelText('Email'), 'inst@darsly.local');
      await user.type(screen.getByLabelText('Password'), 'wrongpass1');
      await user.click(screen.getByRole('button', { name: 'Log in' }));

      expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();

      await user.clear(screen.getByLabelText('Password'));
      await user.type(screen.getByLabelText('Password'), 'correctpass1');
      await user.click(screen.getByRole('button', { name: 'Log in' }));

      expect(await screen.findByText('Instructor Home')).toBeInTheDocument();
      expect(loginMock).toHaveBeenLastCalledWith('inst@darsly.local', 'correctpass1');
    });

    it('registers as instructor when Teach is selected and handles 409 duplicate email', async () => {
      const user = userEvent.setup();
      const registerMock = vi
        .fn()
        .mockRejectedValueOnce({
          response: { status: 409, data: { title: 'Email already registered' } },
        })
        .mockResolvedValueOnce({
          accessToken: 'jwt',
          user: {
            id: 9,
            fullName: 'Ada Lovelace',
            email: 'ada@darsly.local',
            role: ROLES.INSTRUCTOR,
          },
        });

      renderPublicRoute(<RegisterPage />, {
        route: '/register',
        path: '/register',
        authValue: makeAuthValue({ register: registerMock }),
      });

      await user.click(screen.getByRole('button', { name: 'Teach' }));
      await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace');
      await user.type(screen.getByLabelText('Email'), 'ada@darsly.local');
      await user.type(screen.getByLabelText('Password'), 'Password123');
      await user.click(screen.getByRole('button', { name: 'Create account' }));

      expect(
        (await screen.findAllByText('This email is already registered.')).length,
      ).toBeGreaterThan(0);

      await user.click(screen.getByRole('button', { name: 'Create account' }));
      expect(await screen.findByText('Instructor Home')).toBeInTheDocument();
      expect(registerMock).toHaveBeenLastCalledWith({
        fullName: 'Ada Lovelace',
        email: 'ada@darsly.local',
        password: 'Password123',
        registerAsInstructor: true,
      });
    });
  });
});
