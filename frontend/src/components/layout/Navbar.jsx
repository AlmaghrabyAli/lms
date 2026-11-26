import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS_BY_ROLE } from '../../constants/navigation.js';
import { useAuth } from '../../hooks/useAuth.js';
import { PATHS } from '../../routes/paths.js';
import { cn } from '../../utils/cn.js';
import { Button } from '../ui/Button.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { Logo } from '../ui/Logo.jsx';
import { Container } from './Container.jsx';
import { MobileMenu } from './MobileMenu.jsx';
import { UserMenu } from './UserMenu.jsx';

export function Navbar() {
  const { user, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const links = NAV_LINKS_BY_ROLE[role || 'visitor'] || NAV_LINKS_BY_ROLE.visitor;

  const isCourseDetailRoute = location.pathname.startsWith('/courses/');
  const isInstructorRoute = location.pathname.startsWith(PATHS.instructor);

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-line">
        <Container className="h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 h-full">
            <Logo size="navbar" onClick={() => setMobileOpen(false)} />

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 h-full"
            >
              {links.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end ?? item.to === PATHS.home}
                  className={({ isActive }) => {
                    const active =
                      isActive ||
                      (item.to === PATHS.home && isCourseDetailRoute) ||
                      (item.to === PATHS.instructorCourses && isInstructorRoute);
                    return cn(
                      'relative h-full inline-flex items-center text-small font-medium transition-colors duration-150',
                      active ? 'text-primary font-semibold' : 'text-muted hover:text-ink',
                    );
                  }}
                >
                  {({ isActive }) => {
                    const active =
                      isActive ||
                      (item.to === PATHS.home && isCourseDetailRoute) ||
                      (item.to === PATHS.instructorCourses && isInstructorRoute);
                    return (
                      <>
                        <span>{item.label}</span>
                        {active && (
                          <span
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                            aria-hidden="true"
                          />
                        )}
                      </>
                    );
                  }}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <UserMenu user={user} onLogout={logout} />
            ) : (
              <>
                <Button as={Link} to={PATHS.login} variant="ghost">
                  Log in
                </Button>
                <Button as={Link} to={PATHS.register} variant="primary">
                  Sign up
                </Button>
              </>
            )}
          </div>

          <div className="md:hidden">
            <IconButton
              icon={mobileOpen ? X : Menu}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            />
          </div>
        </Container>
      </header>

      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        links={links}
        user={user}
        onLogout={logout}
      />
    </>
  );
}
