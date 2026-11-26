import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

export const Checkbox = forwardRef(function Checkbox({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        'w-5 h-5 rounded-[4px] border-line accent-primary text-primary shrink-0 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:ring-offset-1',
        className,
      )}
      {...props}
    />
  );
});
