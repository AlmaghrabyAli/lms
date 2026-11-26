import { useMemo } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { FormFieldContext } from './formFieldContext.js';

export function FormField({ id, label, helper, error, required = false, className, children }) {
  const helperId = helper && id ? `${id}-helper` : undefined;
  const errorId = error && id ? `${id}-error` : undefined;
  const describedBy = errorId || helperId;

  const fieldMeta = useMemo(
    () => ({
      describedBy,
      hasError: Boolean(error),
    }),
    [describedBy, error],
  );

  return (
    <FormFieldContext.Provider value={fieldMeta}>
      <div className={cn('space-y-1.5', className)}>
        {label && (
          <label htmlFor={id} className="block text-small font-semibold text-ink">
            {label}
            {required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}
        {children}
        {error ? (
          <p
            id={errorId}
            className="flex items-center gap-1.5 text-caption text-danger"
            role="alert"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : helper ? (
          <p id={helperId} className="text-caption text-muted">
            {helper}
          </p>
        ) : null}
      </div>
    </FormFieldContext.Provider>
  );
}
