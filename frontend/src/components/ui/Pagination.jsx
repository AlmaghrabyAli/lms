import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';

function buildPageList(page, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const pages = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);
  return pages;
}

export function Pagination({ page, totalPages, onPageChange, className }) {
  if (!totalPages || totalPages <= 1) return null;

  const items = buildPageList(page, totalPages);

  const handleSelect = (nextPage) => {
    onPageChange(nextPage);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav aria-label="Pagination" className={cn('flex flex-col items-center gap-3 pt-4', className)}>
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <Button
          variant="secondary"
          size="sm"
          icon={ChevronLeft}
          disabled={page <= 1}
          onClick={() => handleSelect(page - 1)}
        >
          Previous
        </Button>

        <div className="flex items-center gap-1">
          {items.map((item) => {
            if (typeof item === 'string') {
              return (
                <span
                  key={item}
                  className="w-9 h-9 inline-flex items-center justify-center text-small text-muted select-none"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }
            const isCurrent = item === page;
            return (
              <button
                key={item}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleSelect(item)}
                className={cn(
                  'w-9 h-9 rounded-control text-small font-semibold tabular-nums transition-colors duration-150 cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border',
                  isCurrent
                    ? 'bg-primary text-white'
                    : 'text-ink hover:bg-primary-tint hover:text-primary',
                )}
              >
                {item}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          iconRight={ChevronRight}
          disabled={page >= totalPages}
          onClick={() => handleSelect(page + 1)}
        >
          Next
        </Button>
      </div>

      <p className="text-caption text-muted tabular-nums">
        Page {page} of {totalPages}
      </p>
    </nav>
  );
}
