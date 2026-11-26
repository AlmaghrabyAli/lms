import { forwardRef } from 'react';
import { buttonVariants } from './buttonVariants.js';
import { Spinner } from './Spinner.jsx';

export const Button = forwardRef(function Button(
  {
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    type = 'button',
    loading = false,
    disabled = false,
    fullWidth = false,
    icon: Icon,
    iconRight: IconRight,
    children,
    className,
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading;
  const isNativeButton = Component === 'button';

  return (
    <Component
      ref={ref}
      type={isNativeButton ? type : undefined}
      disabled={isNativeButton ? isDisabled : undefined}
      aria-disabled={!isNativeButton && isDisabled ? true : undefined}
      className={buttonVariants({
        variant,
        size,
        fullWidth,
        disabled: isDisabled,
        className,
      })}
      {...props}
    >
      {loading ? (
        <>
          <span className="inline-flex items-center justify-center opacity-0 pointer-events-none gap-2">
            {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
            {children && <span className="inline-flex items-center gap-2">{children}</span>}
            {IconRight && <IconRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
          </span>
          <span className="absolute inset-0 inline-flex items-center justify-center">
            <Spinner size="sm" />
          </span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />}
          {children && <span className="inline-flex items-center gap-2">{children}</span>}
          {IconRight && (
            <IconRight className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          )}
        </>
      )}
    </Component>
  );
});
