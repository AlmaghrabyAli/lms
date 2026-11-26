import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:bg-primary-pressed border border-transparent',
  secondary: 'bg-white text-ink border border-line hover:bg-surface active:bg-neutral-tint',
  ghost:
    'bg-transparent text-primary border border-transparent hover:bg-primary-tint active:bg-primary-tint',
  danger: 'bg-danger text-white hover:bg-danger-hover border border-transparent',
};

const SIZE_CLASSES = {
  md: 'h-10 px-4 text-small',
  sm: 'h-8 px-3 text-small',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
} = {}) {
  return cn(
    'relative inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap transition-colors duration-150 select-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:ring-offset-2',
    disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth && 'w-full',
    className,
  );
}
