import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { AuthContext } from '../context/authContextValue.js';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 60_000,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function makeAuthValue(overrides = {}) {
  const user = overrides.user === undefined ? null : overrides.user;
  const role = overrides.role !== undefined ? overrides.role : user?.role || null;
  const accessToken =
    overrides.accessToken !== undefined ? overrides.accessToken : user ? 'test-jwt-token' : null;

  return {
    user,
    role,
    accessToken,
    isAuthenticated:
      overrides.isAuthenticated !== undefined
        ? overrides.isAuthenticated
        : Boolean(user && accessToken),
    isInitializing: overrides.isInitializing ?? false,
    login: overrides.login ?? (async () => ({})),
    register: overrides.register ?? (async () => ({})),
    logout: overrides.logout ?? (() => {}),
  };
}

export function renderWithProviders(
  ui,
  { initialEntries = ['/'], authValue = makeAuthValue(), queryClient } = {},
) {
  const client = queryClient || createTestQueryClient();
  const result = render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );
  return { ...result, queryClient: client };
}

export function renderRoutes(
  routes,
  { initialEntries = ['/'], authValue = makeAuthValue(), queryClient } = {},
) {
  const client = queryClient || createTestQueryClient();
  const memoryRouter = createMemoryRouter(routes, { initialEntries });
  const result = render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <AuthContext.Provider value={authValue}>
          <RouterProvider router={memoryRouter} />
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>,
  );
  return { ...result, queryClient: client, router: memoryRouter };
}
