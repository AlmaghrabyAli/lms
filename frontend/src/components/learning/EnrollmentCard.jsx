import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { PATHS } from '../../routes/paths.js';
import { formatDate } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { LevelBadge } from '../course/LevelBadge.jsx';
import { ThumbnailPlaceholder } from '../course/ThumbnailPlaceholder.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ProgressBar } from '../ui/ProgressBar.jsx';

export function EnrollmentCard({ enrollment }) {
  const isCompleted = Boolean(enrollment.completedAt);
  const isUnavailable = !enrollment.isAvailable;
  const dateLabel =
    isCompleted && enrollment.completedAt
      ? `Completed ${formatDate(enrollment.completedAt)}`
      : enrollment.enrolledAt
        ? `Enrolled ${formatDate(enrollment.enrolledAt)}`
        : '';

  return (
    <article className="bg-white border border-line rounded-card shadow-card overflow-hidden flex flex-col">
      <ThumbnailPlaceholder
        thumbnailUrl={enrollment.thumbnailUrl}
        title={enrollment.title}
        className="border-b border-line"
      />

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <LevelBadge level={enrollment.level} />
            {isUnavailable && <Badge variant="neutral">Unavailable</Badge>}
            {!isUnavailable && isCompleted && <Badge variant="success">Completed</Badge>}
          </div>
          <span className="text-caption text-muted truncate">{enrollment.category}</span>
        </div>

        <h3 className="text-h3 font-semibold text-ink line-clamp-2">{enrollment.title}</h3>

        <div className="flex items-center gap-1.5 text-small text-muted mt-1.5">
          <User className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate">{enrollment.instructorName}</span>
        </div>

        <div className="mt-4 space-y-2 flex-1">
          <ProgressBar
            value={enrollment.progressPercent}
            ariaLabel={`${enrollment.title} progress`}
          />
          <div className="flex items-center justify-between gap-2 text-caption text-muted tabular-nums">
            <span>
              {enrollment.completedLessons} of {pluralize(enrollment.totalLessons, 'lesson')}{' '}
              completed
            </span>
            {dateLabel && <span className="shrink-0">{dateLabel}</span>}
          </div>
        </div>

        {isUnavailable ? (
          <div className="mt-4 pt-3 border-t border-line space-y-2.5">
            <p className="text-caption text-muted">
              This course was unpublished by the instructor and is currently unavailable.
            </p>
            <Button variant="secondary" fullWidth disabled>
              Unavailable
            </Button>
          </div>
        ) : (
          <div className="mt-4 pt-3 border-t border-line">
            <Button
              as={Link}
              to={PATHS.learn(enrollment.courseId)}
              variant={isCompleted ? 'secondary' : 'primary'}
              fullWidth
            >
              {isCompleted ? 'Review' : 'Continue'}
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
