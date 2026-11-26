import { cn } from '../../utils/cn.js';

export function Card({ children, interactive = false, padding = true, className, ...props }) {
  const hasPadding = padding !== false && padding !== 'none';

  return (
    <div
      className={cn(
        'bg-white border border-line rounded-card shadow-card',
        hasPadding && 'p-4 md:p-6',
        interactive && 'transition-all duration-150 hover:shadow-card-hover hover:-translate-y-0.5',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
