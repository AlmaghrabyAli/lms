import { cn } from '../../utils/cn.js';

export function Container({ children, className }) {
  return <div className={cn('max-w-page mx-auto px-4 sm:px-6 w-full', className)}>{children}</div>;
}
