import { Skeleton } from '../ui/Skeleton.jsx';

export function CourseCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-white border border-line rounded-card shadow-card overflow-hidden flex flex-col"
    >
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-6 w-4/5" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="h-4 w-32" />
        <div className="pt-3 border-t border-line flex items-center gap-4">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-14" />
        </div>
      </div>
    </div>
  );
}
