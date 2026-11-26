import { AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this content. Please try again.',
  actionLabel = 'Try again',
  onRetry,
  actionVariant = 'primary',
  secondaryLabel,
  onSecondary,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'bg-white border border-line rounded-card shadow-card py-12 px-6 flex flex-col items-center text-center',
        className,
      )}
    >
      <div className="w-12 h-12 rounded-full bg-danger-tint text-danger flex items-center justify-center mb-4">
        <AlertCircle className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="text-h3 font-semibold text-ink">{title}</h3>
      {description && <p className="text-small text-muted mt-2 max-w-md">{description}</p>}
      {(onRetry || onSecondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button variant={actionVariant} onClick={onRetry}>
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondary && (
            <Button variant="secondary" onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
