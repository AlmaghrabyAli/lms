import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  success: 'bg-success-tint text-success-ink',
  neutral: 'bg-neutral-tint text-neutral-ink',
  primary: 'bg-primary-tint text-primary',
  danger: 'bg-danger-tint text-danger-ink',
  warning: 'bg-warning-tint text-warning-ink',
  rose: 'bg-rose-tint text-rose-ink',
  violet: 'bg-violet-tint text-violet-ink',
  admin: 'bg-ink text-white',
};

export function Badge({ variant = 'neutral', icon: Icon, children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-caption font-semibold whitespace-nowrap shrink-0',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        className,
      )}
    >
      {Icon && <Icon className="w-3 h-3 shrink-0" strokeWidth={2} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
