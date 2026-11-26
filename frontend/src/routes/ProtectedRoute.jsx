import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { PATHS } from '../routes/paths.js';

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div
        className="min-h-screen bg-surface flex items-center justify-center p-6"
        aria-busy="true"
        aria-label="Loading session"
      >
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-8 w-40 mx-auto" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to={PATHS.login} replace state={{ from }} />;
  }

  return <Outlet />;
}
