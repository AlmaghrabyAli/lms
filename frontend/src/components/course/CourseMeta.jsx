import { Clock, Layers, PlayCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { formatDuration, pluralize } from '../../utils/format.js';

export function CourseMeta({ moduleCount, lessonCount, totalDurationMinutes, className }) {
  const durationLabel = totalDurationMinutes > 0 ? formatDuration(totalDurationMinutes) : '0 min';

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-muted tabular-nums',
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{pluralize(moduleCount, 'module')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <PlayCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{pluralize(lessonCount, 'lesson')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{durationLabel}</span>
      </span>
    </div>
  );
}
