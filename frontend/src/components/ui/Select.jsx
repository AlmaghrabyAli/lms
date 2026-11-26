import { forwardRef, useContext } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { FormFieldContext } from './formFieldContext.js';

export const Select = forwardRef(function Select(
  {
    error = false,
    disabled = false,
    children,
    className,
    'aria-describedby': ariaDescribedByProp,
    ...props
  },
  ref,
) {
  const fieldMeta = useContext(FormFieldContext);
  const hasError = error || Boolean(fieldMeta?.hasError);
  const describedBy = ariaDescribedByProp ?? fieldMeta?.describedBy;

  return (
    <div className="relative">
      <select
        ref={ref}
        disabled={disabled}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full h-10 appearance-none rounded-control border bg-white pl-3 pr-9 text-small text-ink transition-colors duration-150',
          'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-border',
          hasError ? 'border-danger focus:border-danger focus:ring-danger-border' : 'border-line',
          disabled ? 'bg-surface text-muted cursor-not-allowed' : 'cursor-pointer',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="w-4 h-4 text-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  );
});
