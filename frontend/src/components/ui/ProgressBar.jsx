import { cn } from '../../utils/cn.js';

export function ProgressBar({
  value = 0,
  showLabel = true,
  labelPosition = 'right',
  labelText,
  ariaLabel = 'Progress',
  className,
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));
  const isComplete = clamped === 100;
  const displayLabel = labelText || `${clamped}%`;

  return (
    <div
      className={cn(labelPosition === 'top' ? 'space-y-1.5' : 'flex items-center gap-3', className)}
    >
      {showLabel && labelPosition === 'top' && (
        <div className="flex items-center justify-between text-small font-semibold text-ink tabular-nums">
          <span>{ariaLabel}</span>
          <span>{displayLabel}</span>
        </div>
      )}

      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="flex-1 h-2 rounded-full bg-line overflow-hidden"
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            isComplete ? 'bg-success' : 'bg-primary',
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {showLabel && labelPosition === 'right' && (
        <span className="text-small font-semibold text-ink tabular-nums shrink-0">
          {displayLabel}
        </span>
      )}
    </div>
  );
}
