import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setStoredSession } from '../utils/session.js';
import { apiClient, registerUnauthorizedHandler, resetUnauthorizedGuard } from './client.js';

function make401Error(config, title = 'Unauthorized') {
  return new AxiosError(
    'Request failed with status code 401',
    'ERR_BAD_REQUEST',
    config,
    {},
    {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config,
      data: { title, status: 401 },
    },
  );
}

describe('apiClient interceptors', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    resetUnauthorizedGuard();
    registerUnauthorizedHandler(null);
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    registerUnauthorizedHandler(null);
    resetUnauthorizedGuard();
  });

  it('injects Authorization Bearer token when darsly.session is present', async () => {
    setStoredSession({
      accessToken: 'jwt-123',
      expiresAtUtc: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: 'Student' },
    });

    let seenAuthHeader = null;
    apiClient.defaults.adapter = async (config) => {
      seenAuthHeader = config.headers?.Authorization;
      return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
    };

    await apiClient.get('/me/dashboard');
    expect(seenAuthHeader).toBe('Bearer jwt-123');
  });

  it('does NOT trigger unauthorized handler on 401 from /auth/login or /auth/register', async () => {
    const handler = vi.fn();
    registerUnauthorizedHandler(handler);

    apiClient.defaults.adapter = async (config) => {
      throw make401Error(config, 'Invalid email or password');
    };

    await expect(
      apiClient.post('/auth/login', { email: 'a@b.com', password: 'bad' }),
    ).rejects.toThrow();
    await expect(
      apiClient.post('/auth/register', { email: 'a@b.com', password: 'bad' }),
    ).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();
  });

  it('fires unauthorized handler once on concurrent 401s and passes hadSession correctly', async () => {
    const handler = vi.fn();
    registerUnauthorizedHandler(handler);

    setStoredSession({
      accessToken: 'expired-or-revoked',
      expiresAtUtc: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      user: { id: 1, fullName: 'Student', email: 's@darsly.dev', role: 'Student' },
    });

    apiClient.defaults.adapter = async (config) => {
      throw make401Error(config);
    };

    await Promise.allSettled([apiClient.get('/me/dashboard'), apiClient.get('/me/enrollments')]);

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({ hadSession: true });
    expect(window.localStorage.getItem('darsly.session')).toBeNull();
  });

  it('passes hadSession: false when no session existed', async () => {
    const handler = vi.fn();
    registerUnauthorizedHandler(handler);

    apiClient.defaults.adapter = async (config) => {
      throw make401Error(config);
    };

    await expect(apiClient.get('/me/dashboard')).rejects.toThrow();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith({ hadSession: false });
  });
});
