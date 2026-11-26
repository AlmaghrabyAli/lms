import { BookOpen } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';

export function EmptyState({
  icon: Icon = BookOpen,
  title,
  description,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  className,
}) {
  return (
    <div
      className={cn(
        'bg-white border border-line rounded-card shadow-card py-12 px-6 flex flex-col items-center text-center',
        className,
      )}
    >
      <div className="w-12 h-12 rounded-full bg-primary-tint text-primary flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="text-h3 font-semibold text-ink">{title}</h3>
      {description && <p className="text-small text-muted mt-2 max-w-md">{description}</p>}
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button variant={actionVariant} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
