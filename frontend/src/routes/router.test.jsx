import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { apiClient } from '../api/client.js';
import { ROLES } from '../constants/roles.js';
import { makeAuthValue, renderRoutes } from '../test/testUtils.jsx';
import { PATHS } from './paths.js';
import { roleHome } from './roleHome.js';
import { router } from './router.jsx';

describe('Router guards, roleHome, invalid URL params, and error states', () => {
  const originalAdapter = apiClient.defaults.adapter;

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  it('computes roleHome accurately for all roles', () => {
    expect(roleHome(ROLES.STUDENT)).toBe(PATHS.myLearning);
    expect(roleHome(ROLES.INSTRUCTOR)).toBe(PATHS.instructorCourses);
    expect(roleHome(ROLES.ADMIN)).toBe(PATHS.admin);
    expect(roleHome(null)).toBe(PATHS.home);
  });

  it('redirects unauthenticated users from protected routes to /login preserving state.from', async () => {
    const { router: memoryRouter } = renderRoutes(router.routes, {
      initialEntries: ['/my-learning?filter=active'],
      authValue: makeAuthValue({ user: null }),
    });

    await waitFor(() => {
      expect(memoryRouter.state.location.pathname).toBe(PATHS.login);
    });
    expect(memoryRouter.state.location.state).toEqual({ from: '/my-learning?filter=active' });
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('redirects authenticated users away from /login and /register to roleHome', async () => {
    apiClient.defaults.adapter = async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: {
        totalUsers: 1,
        students: 1,
        instructors: 0,
        admins: 0,
        inactiveUsers: 0,
        totalCourses: 0,
        publishedCourses: 0,
        draftCourses: 0,
        totalEnrollments: 0,
        totalLessons: 0,
        totalQuizzes: 0,
        totalAssignments: 0,
        quizAttemptsSubmitted: 0,
        totalSubmissions: 0,
        gradedSubmissions: 0,
        newUsersLast7Days: 0,
        enrollmentsLast7Days: 0,
        topCourses: [],
      },
    });

    const { router: memoryRouter } = renderRoutes(router.routes, {
      initialEntries: ['/login'],
      authValue: makeAuthValue({
        user: { id: 9, fullName: 'Platform Admin', email: 'a@darsly.dev', role: ROLES.ADMIN },
      }),
    });

    await waitFor(() => {
      expect(memoryRouter.state.location.pathname).toBe(PATHS.admin);
    });
  });

  it('enforces strict role boundaries between Student, Instructor, and Admin routes', async () => {
    apiClient.defaults.adapter = async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: {
        enrolledCount: 0,
        completedCount: 0,
        inProgressCount: 0,
        completedLessonsCount: 0,
        continueLearning: null,
        enrollments: [],
        upcomingAssignments: [],
        recentQuizResults: [],
      },
    });

    const studentAuth = makeAuthValue({
      user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: ROLES.STUDENT },
    });

    const { router: studentRouter } = renderRoutes(router.routes, {
      initialEntries: ['/admin/users'],
      authValue: studentAuth,
    });

    await waitFor(() => {
      expect(studentRouter.state.location.pathname).toBe(PATHS.myLearning);
    });

    apiClient.defaults.adapter = async (config) => ({
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: { items: [], page: 1, pageSize: 12, totalCount: 0, totalPages: 0 },
    });

    const instructorAuth = makeAuthValue({
      user: { id: 2, fullName: 'Instructor', email: 'i@darsly.dev', role: ROLES.INSTRUCTOR },
    });

    const { router: instRouter } = renderRoutes(router.routes, {
      initialEntries: ['/my-grades'],
      authValue: instructorAuth,
    });

    await waitFor(() => {
      expect(instRouter.state.location.pathname).toBe(PATHS.instructorCourses);
    });
  });

  it('rejects non-positive-int dynamic URL parameters safely without firing invalid API calls', async () => {
    let apiCalls = 0;
    apiClient.defaults.adapter = async () => {
      apiCalls += 1;
      throw new Error('Should not have called API');
    };

    const studentAuth = makeAuthValue({
      user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: ROLES.STUDENT },
    });
    const instructorAuth = makeAuthValue({
      user: { id: 2, fullName: 'Instructor', email: 'i@darsly.dev', role: ROLES.INSTRUCTOR },
    });

    renderRoutes(router.routes, {
      initialEntries: ['/learn/abc'],
      authValue: studentAuth,
    });
    expect(await screen.findByText('Invalid course or lesson link')).toBeInTheDocument();

    renderRoutes(router.routes, {
      initialEntries: ['/quizzes/0'],
      authValue: studentAuth,
    });
    expect(await screen.findByText('Invalid quiz link')).toBeInTheDocument();

    renderRoutes(router.routes, {
      initialEntries: ['/assignments/foo'],
      authValue: studentAuth,
    });
    expect(await screen.findByText('Invalid assignment link')).toBeInTheDocument();

    renderRoutes(router.routes, {
      initialEntries: ['/instructor/courses/bad'],
      authValue: instructorAuth,
    });
    expect(await screen.findByText('Invalid course URL')).toBeInTheDocument();

    renderRoutes(router.routes, {
      initialEntries: ['/instructor/quizzes/abc'],
      authValue: instructorAuth,
    });
    expect(await screen.findByText('Invalid quiz URL')).toBeInTheDocument();

    renderRoutes(router.routes, {
      initialEntries: ['/instructor/assignments/xyz/submissions'],
      authValue: instructorAuth,
    });
    expect(await screen.findByText('Invalid assignment URL')).toBeInTheDocument();

    expect(apiCalls).toBe(0);
  });

  it('renders NotFoundPage for unknown routes and RouteErrorBoundary when a route throws', async () => {
    renderRoutes(router.routes, {
      initialEntries: ['/some/missing/route'],
      authValue: makeAuthValue({ user: null }),
    });
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();

    function Boom() {
      throw new Error('Test route crash');
    }

    const failingRoutes = [
      {
        path: '/boom',
        element: <Boom />,
        errorElement: router.routes[0].errorElement,
      },
    ];
    renderRoutes(failingRoutes, { initialEntries: ['/boom'] });
    expect(await screen.findByText('Test route crash')).toBeInTheDocument();
  });
});
