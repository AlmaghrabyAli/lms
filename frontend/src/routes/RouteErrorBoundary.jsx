import { useNavigate, useRouteError } from 'react-router-dom';
import { Container } from '../components/layout/Container.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { PATHS } from './paths.js';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  const message =
    error instanceof Error && error.message
      ? error.message
      : 'An unexpected error occurred while rendering this page.';

  return (
    <div className="min-h-screen bg-surface py-12 flex items-center">
      <Container>
        <ErrorState
          title="Something went wrong"
          description={message}
          actionLabel="Try again"
          onRetry={() => window.location.reload()}
          secondaryLabel="Go to home"
          onSecondary={() => navigate(PATHS.home)}
        />
      </Container>
    </div>
  );
}
