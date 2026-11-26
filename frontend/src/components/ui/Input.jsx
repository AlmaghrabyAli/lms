import { forwardRef, useContext, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { FormFieldContext } from './formFieldContext.js';

export const Input = forwardRef(function Input(
  {
    type = 'text',
    error = false,
    disabled = false,
    suffix,
    leftIcon: LeftIcon,
    className,
    'aria-describedby': ariaDescribedByProp,
    ...props
  },
  ref,
) {
  const [showPassword, setShowPassword] = useState(false);
  const fieldMeta = useContext(FormFieldContext);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const hasError = error || Boolean(fieldMeta?.hasError);
  const describedBy = ariaDescribedByProp ?? fieldMeta?.describedBy;

  return (
    <div className="relative flex items-center">
      {LeftIcon && (
        <span className="absolute left-3 text-subtle pointer-events-none inline-flex items-center">
          <LeftIcon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <input
        ref={ref}
        type={resolvedType}
        disabled={disabled}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full h-10 rounded-control border bg-white px-3 text-small text-ink placeholder:text-subtle transition-colors duration-150',
          'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary-border',
          hasError ? 'border-danger focus:border-danger focus:ring-danger-border' : 'border-line',
          disabled && 'bg-surface text-muted cursor-not-allowed',
          LeftIcon && 'pl-9',
          isPassword ? 'pr-10' : suffix ? (String(suffix).length > 3 ? 'pr-16' : 'pr-12') : '',
          className,
        )}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute right-2 w-7 h-7 rounded-control text-muted hover:text-ink hover:bg-neutral-tint inline-flex items-center justify-center cursor-pointer"
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      )}
      {!isPassword && suffix && (
        <span className="absolute right-3 text-small text-muted pointer-events-none select-none">
          {suffix}
        </span>
      )}
    </div>
  );
});
