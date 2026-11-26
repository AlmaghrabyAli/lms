import { forwardRef, useContext } from 'react';
import { cn } from '../../utils/cn.js';
import { FormFieldContext } from './formFieldContext.js';

export const Textarea = forwardRef(function Textarea(
  {
    error = false,
    disabled = false,
    className,
    rows = 5,
    'aria-describedby': ariaDescribedByProp,
    ...props
  },
  ref,
) {
  const fieldMeta = useContext(FormFieldContext);
  const hasError = error || Boolean(fieldMeta?.hasError);
  const describedBy = ariaDescribedByProp ?? fieldMeta?.describedBy;

  return (
    <textarea
      ref={ref}
      rows={rows}
      disabled={disabled}
      aria-invalid={hasError ? 'true' : undefined}
      aria-describedby={describedBy}
      className={cn(
        'w-full min-h-[120px] rounded-control border bg-white p-3 text-small text-ink placeholder:text-subtle resize-y transition-colors duration-150',
        'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-border',
        hasError ? 'border-danger focus:border-danger focus:ring-danger-border' : 'border-line',
        disabled && 'bg-surface text-muted cursor-not-allowed',
        className,
      )}
      {...props}
    />
  );
});
