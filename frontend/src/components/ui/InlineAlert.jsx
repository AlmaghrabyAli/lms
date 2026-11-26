import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const VARIANT_MAP = {
  success: {
    container: 'bg-success-tint border-success-border text-success-ink',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'bg-warning-tint border-warning-border text-warning-ink',
    Icon: AlertCircle,
  },
  danger: {
    container: 'bg-danger-tint border-danger-border text-danger-ink',
    Icon: AlertCircle,
  },
  info: {
    container: 'bg-primary-tint border-primary-border text-primary',
    Icon: Info,
  },
};

export function InlineAlert({ variant = 'info', title, children, className }) {
  const cfg = VARIANT_MAP[variant] || VARIANT_MAP.info;
  const { Icon } = cfg;

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn(
        'w-full rounded-control border px-4 py-3 flex items-start gap-3 text-small',
        cfg.container,
        className,
      )}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
      <div className="flex-1 min-w-0 leading-5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : undefined}>{children}</div>}
      </div>
    </div>
  );
}
