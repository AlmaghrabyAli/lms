import { Navigate, Outlet } from 'react-router-dom';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { roleHome } from './roleHome.js';

export function RoleRoute({ roles }) {
  const { role, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div
        className="min-h-[60vh] flex items-center justify-center p-6"
        aria-busy="true"
        aria-label="Checking permissions"
      >
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-7 w-44 mx-auto" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    );
  }

  if (!role || !roles.includes(role)) {
    return <Navigate to={roleHome(role)} replace />;
  }

  return <Outlet />;
}
