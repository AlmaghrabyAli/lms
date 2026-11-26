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
import { AdminCoursesPage } from './AdminCoursesPage.jsx';
import { AdminOverviewPage } from './AdminOverviewPage.jsx';
import { AdminUsersPage } from './AdminUsersPage.jsx';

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

const adminAuth = makeAuthValue({
  user: { id: 1, fullName: 'Platform Admin', email: 'admin@darsly.local', role: ROLES.ADMIN },
});

function renderAdmin(ui, route) {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider value={adminAuth}>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path="*" element={ui} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Admin screens', () => {
  describe('AdminOverviewPage', () => {
    it('handles error+retry and renders all stats and top courses', async () => {
      const user = userEvent.setup();
      let fail = true;

      installAdapter(() => {
        if (fail) return { __error: true, status: 500, title: 'Stats unavailable' };
        return {
          totalUsers: 42,
          students: 35,
          instructors: 6,
          admins: 1,
          inactiveUsers: 2,
          totalCourses: 12,
          publishedCourses: 10,
          draftCourses: 2,
          totalEnrollments: 120,
          totalLessons: 85,
          totalQuizzes: 14,
          totalAssignments: 11,
          quizAttemptsSubmitted: 200,
          totalSubmissions: 50,
          gradedSubmissions: 40,
          newUsersLast7Days: 5,
          enrollmentsLast7Days: 18,
          topCourses: [{ courseId: 1, title: 'Web Development', enrollmentCount: 60 }],
        };
      });

      renderAdmin(<AdminOverviewPage />, '/admin');
      expect(await screen.findByText('Could not load platform statistics')).toBeInTheDocument();

      fail = false;
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      expect(await screen.findByText('42')).toBeInTheDocument();
      expect(screen.getByText('1. Web Development')).toBeInTheDocument();
      expect(screen.getByText('80% graded')).toBeInTheDocument();
    });
  });

  describe('AdminUsersPage', () => {
    it('disables self-actions, updates role & active status, and filters users', async () => {
      const user = userEvent.setup();
      let targetRole = 'Student';
      let targetActive = true;

      const calls = installAdapter(({ method, url, data }) => {
        if (method === 'GET' && url === '/admin/users') {
          return {
            items: [
              {
                id: 1,
                fullName: 'Platform Admin',
                email: 'admin@darsly.local',
                role: 'Admin',
                isActive: true,
                createdAt: '2026-01-01T00:00:00',
                coursesCount: 0,
                enrollmentsCount: 0,
              },
              {
                id: 22,
                fullName: 'Zayd Mansour',
                email: 'zayd@darsly.local',
                role: targetRole,
                isActive: targetActive,
                createdAt: '2026-01-05T00:00:00',
                coursesCount: 0,
                enrollmentsCount: 2,
              },
            ],
            page: 1,
            pageSize: 20,
            totalCount: 2,
            totalPages: 1,
          };
        }
        if (method === 'PUT' && url === '/admin/users/22/role') {
          targetRole = data.role;
          return { id: 22, fullName: 'Zayd Mansour', role: data.role, isActive: targetActive };
        }
        if (method === 'PUT' && url === '/admin/users/22/active') {
          targetActive = data.isActive;
          return { id: 22, fullName: 'Zayd Mansour', role: targetRole, isActive: data.isActive };
        }
        return {};
      });

      renderAdmin(<AdminUsersPage />, '/admin/users');
      expect((await screen.findAllByText('Zayd Mansour')).length).toBeGreaterThan(0);
      expect(screen.getAllByText('You').length).toBeGreaterThan(0);

      const changeRoleButtons = screen.getAllByRole('button', { name: 'Change role' });
      expect(changeRoleButtons[0]).toBeDisabled();
      expect(changeRoleButtons[1]).toBeEnabled();

      await user.click(changeRoleButtons[1]);
      await user.click(screen.getByRole('radio', { name: /Instructor/i }));
      await user.click(screen.getByRole('button', { name: 'Save role' }));

      await waitFor(() => {
        expect(
          calls.some((c) => c.url === '/admin/users/22/role' && c.data.role === 'Instructor'),
        ).toBe(true);
      });

      await user.click(screen.getAllByRole('button', { name: 'Deactivate' })[1]);
      await user.click(screen.getByRole('button', { name: 'Deactivate user' }));

      await waitFor(() => {
        expect(
          calls.some((c) => c.url === '/admin/users/22/active' && c.data.isActive === false),
        ).toBe(true);
      });

      await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'zayd');
      await waitFor(
        () => {
          const last = calls.filter((c) => c.url === '/admin/users').pop();
          expect(last.params.search).toBe('zayd');
        },
        { timeout: 1500 },
      );
    });
  });

  describe('AdminCoursesPage', () => {
    it('filters by status, shows empty state when no match, and unpublishes a live course', async () => {
      const user = userEvent.setup();
      let isPublished = true;

      const calls = installAdapter(({ method, url, params }) => {
        if (method === 'GET' && url === '/admin/courses') {
          if (params?.status === 'draft') {
            return { items: [], page: 1, pageSize: 20, totalCount: 0, totalPages: 0 };
          }
          return {
            items: [
              {
                id: 9,
                title: 'Data Structures',
                slug: 'data-structures',
                instructorId: 2,
                instructorName: 'Prof. Malik',
                category: 'CS',
                level: 'Intermediate',
                isPublished,
                enrollmentCount: 15,
                lessonCount: 8,
                createdAt: '2026-01-01T00:00:00',
                updatedAt: '2026-01-10T00:00:00',
              },
            ],
            page: 1,
            pageSize: 20,
            totalCount: 1,
            totalPages: 1,
          };
        }
        if (method === 'POST' && url === '/admin/courses/9/unpublish') {
          isPublished = false;
          return { id: 9, title: 'Data Structures', isPublished: false };
        }
        return {};
      });

      renderAdmin(<AdminCoursesPage />, '/admin/courses');
      expect((await screen.findAllByText('Data Structures')).length).toBeGreaterThan(0);

      await user.click(screen.getAllByRole('button', { name: 'Unpublish' })[0]);
      await user.click(screen.getByRole('button', { name: 'Unpublish course' }));

      await waitFor(() => {
        expect(
          calls.some((c) => c.method === 'POST' && c.url === '/admin/courses/9/unpublish'),
        ).toBe(true);
      });

      await user.selectOptions(screen.getByLabelText('Filter by status'), 'draft');
      expect(await screen.findByText('No courses match your filters')).toBeInTheDocument();
    });
  });
});
