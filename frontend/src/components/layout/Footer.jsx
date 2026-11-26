import { Logo } from '../ui/Logo.jsx';
import { Container } from './Container.jsx';

export function Footer() {
  return (
    <footer className="bg-surface border-t border-line py-6">
      <Container className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Logo size="footer" />
        <p className="text-small text-muted text-center sm:text-right">
          © 2026 Darsly. A learning management system.
        </p>
      </Container>
    </footer>
  );
}
