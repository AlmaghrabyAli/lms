import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function PageHeader({
  breadcrumbs,
  title,
  subtitle,
  actions,
  badge,
  focusOnMount = true,
  className,
}) {
  const headingRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (focusOnMount && headingRef.current) {
      headingRef.current.focus({ preventScroll: true });
    }
  }, [pathname, focusOnMount]);

  return (
    <div className={cn('mb-8', className)}>
      {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-small text-muted">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li
                  key={`${crumb.label}-${idx}`}
                  className="inline-flex items-center gap-1.5 min-w-0"
                >
                  {idx > 0 && (
                    <ChevronRight
                      className="w-4 h-4 text-subtle shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  {isLast || !crumb.to ? (
                    <span
                      aria-current={isLast ? 'page' : undefined}
                      className={cn('truncate', isLast && 'text-ink font-medium')}
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link to={crumb.to} className="hover:text-ink transition-colors truncate">
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-[28px] leading-[36px] md:text-h1 font-bold text-ink focus:outline-none"
            >
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && <p className="text-body text-muted mt-1">{subtitle}</p>}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
