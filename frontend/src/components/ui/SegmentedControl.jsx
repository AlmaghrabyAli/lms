import { cn } from '../../utils/cn.js';

export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel = 'Filter options',
  fullWidth = false,
  className,
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-control bg-neutral-tint overflow-x-auto no-scrollbar max-w-full',
        fullWidth && 'w-full',
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-8 px-3 rounded-[6px] text-small whitespace-nowrap transition-colors duration-150 shrink-0 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border',
              fullWidth && 'flex-1',
              isSelected
                ? 'bg-white text-primary font-semibold shadow-card'
                : 'text-muted hover:text-ink font-medium',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
