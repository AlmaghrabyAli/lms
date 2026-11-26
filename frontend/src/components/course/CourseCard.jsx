import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { CourseMeta } from './CourseMeta.jsx';
import { LevelBadge } from './LevelBadge.jsx';
import { ThumbnailPlaceholder } from './ThumbnailPlaceholder.jsx';

export function CourseCard({ course }) {
  return (
    <Link
      to={`/courses/${course.slug}`}
      className="group flex flex-col bg-white border border-line rounded-card shadow-card overflow-hidden transition-all duration-150 hover:shadow-card-hover hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-border focus-visible:border-primary"
    >
      <ThumbnailPlaceholder
        thumbnailUrl={course.thumbnailUrl}
        title={course.title}
        className="border-b border-line"
      />

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <LevelBadge level={course.level} />
          <span className="text-caption text-muted truncate">{course.category}</span>
        </div>

        <h3 className="text-h3 font-semibold text-ink line-clamp-2 group-hover:text-primary transition-colors">
          {course.title}
        </h3>

        <p className="text-small text-muted line-clamp-2 mt-1.5 flex-1">{course.description}</p>

        <div className="flex items-center gap-1.5 text-small text-muted mt-4">
          <User className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="truncate">{course.instructorName}</span>
        </div>

        <div className="pt-3 mt-3 border-t border-line">
          <CourseMeta
            moduleCount={course.moduleCount}
            lessonCount={course.lessonCount}
            totalDurationMinutes={course.totalDurationMinutes}
          />
        </div>
      </div>
    </Link>
  );
}
