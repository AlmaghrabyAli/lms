import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  default: 'text-muted hover:bg-neutral-tint hover:text-ink',
  danger: 'text-muted hover:bg-danger-tint hover:text-danger',
};

export const IconButton = forwardRef(function IconButton(
  {
    icon: Icon,
    variant = 'default',
    type = 'button',
    disabled = false,
    className,
    'aria-label': ariaLabel,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        'w-10 h-10 md:w-8 md:h-8 rounded-control inline-flex items-center justify-center transition-colors duration-150 shrink-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:border-primary',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
});
