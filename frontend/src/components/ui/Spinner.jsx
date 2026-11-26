import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'w-4 h-4 border-2',
  md: 'w-5 h-5 border-2',
  lg: 'w-6 h-6 border-[2.5px]',
};

export function Spinner({ size = 'sm', className }) {
  return (
    <span
      className={cn(
        'inline-block rounded-full border-current border-t-transparent animate-spin shrink-0',
        SIZE_CLASSES[size] || SIZE_CLASSES.sm,
        className,
      )}
      aria-hidden="true"
    />
  );
}
