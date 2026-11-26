import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function LessonActions({
  courseId,
  previousLessonId,
  nextLessonId,
  isCompleted,
  isToggling,
  isPreviewMode,
  onToggleComplete,
}) {
  return (
    <div className="bg-white border border-line rounded-card shadow-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {previousLessonId ? (
          <Button
            as={Link}
            to={`/learn/${courseId}/lessons/${previousLessonId}`}
            variant="secondary"
            icon={ChevronLeft}
          >
            Previous
          </Button>
        ) : (
          <Button variant="secondary" icon={ChevronLeft} disabled>
            Previous
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {!isPreviewMode && (
          <Button
            variant={isCompleted ? 'secondary' : 'primary'}
            icon={CheckCircle2}
            loading={isToggling}
            onClick={onToggleComplete}
          >
            {isCompleted ? 'Completed' : 'Mark as complete'}
          </Button>
        )}

        {nextLessonId ? (
          <Button
            as={Link}
            to={`/learn/${courseId}/lessons/${nextLessonId}`}
            variant={isPreviewMode ? 'primary' : 'secondary'}
            iconRight={ChevronRight}
          >
            Next lesson
          </Button>
        ) : (
          <Button variant="secondary" iconRight={ChevronRight} disabled>
            Next lesson
          </Button>
        )}
      </div>
    </div>
  );
}
