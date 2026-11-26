import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

const ROLE_BADGE_VARIANT = {
  Student: 'primary',
  Instructor: 'violet',
  Admin: 'admin',
};

export function MobileMenu({ isOpen, onClose, links, user, onLogout }) {
  const location = useLocation();
  const isCourseDetailRoute = location.pathname.startsWith('/courses/');
  const isInstructorRoute = location.pathname.startsWith('/instructor');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile menu"
      className="md:hidden fixed top-16 left-0 right-0 z-40 bg-white border-b border-line shadow-dropdown px-4 py-4 space-y-4"
    >
      <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end ?? item.to === '/'}
            onClick={onClose}
            className={({ isActive }) => {
              const active =
                isActive ||
                (item.to === '/' && isCourseDetailRoute) ||
                (item.to === '/instructor/courses' && isInstructorRoute);
              return cn(
                'h-10 px-3 rounded-control inline-flex items-center text-small font-medium transition-colors',
                active ? 'bg-primary-tint text-primary font-semibold' : 'text-ink hover:bg-surface',
              );
            }}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="pt-3 border-t border-line">
        {user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-1">
              <Avatar name={user.fullName} size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-small font-semibold text-ink truncate">{user.fullName}</p>
                <p className="text-caption text-muted truncate">{user.email}</p>
              </div>
              <Badge variant={ROLE_BADGE_VARIANT[user.role] || 'neutral'}>{user.role}</Badge>
            </div>
            <Button
              variant="secondary"
              fullWidth
              icon={LogOut}
              onClick={() => {
                onClose();
                onLogout();
              }}
            >
              Log out
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Button as={Link} to="/login" variant="secondary" fullWidth onClick={onClose}>
              Log in
            </Button>
            <Button as={Link} to="/register" variant="primary" fullWidth onClick={onClose}>
              Sign up
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
