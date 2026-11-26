import { cn } from '../../utils/cn.js';

export function Skeleton({ className, style }) {
  return (
    <div
      aria-hidden="true"
      className={cn('rounded-control skeleton-shimmer', className)}
      style={style}
    />
  );
}

export function TableSkeleton({ rows = 4 }) {
  return (
    <div
      aria-hidden="true"
      className="bg-white border border-line rounded-card shadow-card overflow-hidden"
    >
      <div className="bg-surface border-b border-line h-11 px-4 flex items-center gap-6">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20 hidden sm:block" />
        <Skeleton className="h-3 w-16 ml-auto" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="px-4 py-4 flex items-center gap-6">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-48 max-w-full" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-4 w-20 hidden sm:block" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 w-16 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
