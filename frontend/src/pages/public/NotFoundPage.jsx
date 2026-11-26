import { useNavigate } from 'react-router-dom';
import { Container } from '../../components/layout/Container.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { roleHome } from '../../routes/roleHome.js';

export function NotFoundPage() {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();
  const { role } = useAuth();

  return (
    <div className="py-12">
      <Container>
        <ErrorState
          title="Page not found"
          description="The page you requested does not exist or has been moved."
          actionLabel="Go to home"
          onRetry={() => navigate(roleHome(role))}
        />
      </Container>
    </div>
  );
}
