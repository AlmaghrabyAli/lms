import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient, resetUnauthorizedGuard } from '../api/client.js';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getStoredSession, setStoredSession } from '../utils/session.js';
import { AuthProvider } from './AuthContext.jsx';

function AuthConsumer({ onNavigate }) {
  const { user, role, isAuthenticated, isInitializing, login, register, logout } = useAuth();

  return (
    <div>
      <span data-testid="init">{String(isInitializing)}</span>
      <span data-testid="authed">{String(isAuthenticated)}</span>
      <span data-testid="role">{role || 'none'}</span>
      <span data-testid="name">{user?.fullName || 'guest'}</span>
      <button type="button" onClick={() => login('s@darsly.dev', 'secret123')}>
        Do login
      </button>
      <button
        type="button"
        onClick={() =>
          register({
            fullName: 'New Instructor',
            email: 'i@darsly.dev',
            password: 'Password123',
            registerAsInstructor: true,
          })
        }
      >
        Do register
      </button>
      <button type="button" onClick={logout}>
        Do logout
      </button>
      {onNavigate && null}
    </div>
  );
}

describe('AuthContext lifecycle', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    resetUnauthorizedGuard();
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    resetUnauthorizedGuard();
  });

  it('refreshes user profile on startup via /auth/me when a valid stored session exists', async () => {
    setStoredSession({
      accessToken: 'stored-jwt',
      expiresAtUtc: new Date(Date.now() + 3600_000).toISOString(),
      user: { id: 1, fullName: 'Old Name', email: 's@darsly.dev', role: 'Student' },
    });

    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/me') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: { id: 1, fullName: 'Fresh Name', email: 's@darsly.dev', role: 'Student' },
        };
      }
      throw new Error(`Unexpected request: ${config.url}`);
    };

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <AuthConsumer />
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('init').textContent).toBe('false');
    });
    expect(screen.getByTestId('authed').textContent).toBe('true');
    expect(screen.getByTestId('name').textContent).toBe('Fresh Name');
    expect(getStoredSession()?.user.fullName).toBe('Fresh Name');
  });

  it('clears session and fires navigation event when /auth/me returns 401', async () => {
    setStoredSession({
      accessToken: 'revoked-jwt',
      expiresAtUtc: new Date(Date.now() + 3600_000).toISOString(),
      user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: 'Student' },
    });

    const navEvents = [];
    const listener = (e) => navEvents.push(e.detail);
    window.addEventListener('darsly:navigate', listener);

    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        {},
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
          data: { title: 'Unauthorized', status: 401 },
        },
      );
    };

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <AuthConsumer />
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('init').textContent).toBe('false');
      expect(screen.getByTestId('authed').textContent).toBe('false');
    });
    expect(getStoredSession()).toBeNull();
    expect(navEvents.some((d) => d.to === '/login' && d.replace === true)).toBe(true);
    window.removeEventListener('darsly:navigate', listener);
  });

  it('updates session and clears React Query cache on login, register, and logout', async () => {
    const user = userEvent.setup();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const clearSpy = vi.spyOn(client, 'clear');

    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/login') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            accessToken: 'login-jwt',
            expiresAtUtc: new Date(Date.now() + 3600_000).toISOString(),
            user: { id: 2, fullName: 'Demo Student', email: 's@darsly.dev', role: 'Student' },
          },
        };
      }
      return {
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
        data: {
          accessToken: 'reg-jwt',
          expiresAtUtc: new Date(Date.now() + 3600_000).toISOString(),
          user: { id: 3, fullName: 'New Instructor', email: 'i@darsly.dev', role: 'Instructor' },
        },
      };
    };

    render(
      <QueryClientProvider client={client}>
        <ToastProvider>
          <AuthProvider>
            <AuthConsumer />
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Do login' }));
    await waitFor(() => expect(screen.getByTestId('role').textContent).toBe('Student'));
    expect(clearSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Do register' }));
    await waitFor(() => expect(screen.getByTestId('role').textContent).toBe('Instructor'));
    expect(clearSpy).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Do logout' }));
    expect(screen.getByTestId('authed').textContent).toBe('false');
    expect(clearSpy).toHaveBeenCalledTimes(3);
  });
});
