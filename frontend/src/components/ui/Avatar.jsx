import { cn } from '../../utils/cn.js';
import { getInitials } from '../../utils/format.js';

const SIZE_CLASSES = {
  32: 'w-8 h-8 text-caption',
  40: 'w-10 h-10 text-small',
};

export function Avatar({ name, size = 32, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'rounded-full bg-primary-tint text-primary font-semibold inline-flex items-center justify-center shrink-0 select-none',
        SIZE_CLASSES[size] || SIZE_CLASSES[32],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
