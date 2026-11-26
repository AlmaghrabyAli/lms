import {
  ChevronDown,
  ChevronUp,
  FileText,
  Link2,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatDuration } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { IconButton } from '../ui/IconButton.jsx';

const LESSON_ICONS = {
  Video: PlayCircle,
  Text: FileText,
  Link: Link2,
};

export function ModuleCard({
  module,
  index,
  totalModules,
  onMoveModule,
  movingModuleId,
  onEditModule,
  onDeleteModule,
  onAddLesson,
  onMoveLesson,
  movingLessonId,
  onEditLesson,
  onDeleteLesson,
}) {
  const lessons = module.lessons || [];
  const isModuleMoving = movingModuleId === module.id;

  return (
    <Card padding={false} className="overflow-hidden">
      <div className="px-5 py-4 bg-surface border-b border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Badge variant="neutral">Module {module.orderIndex}</Badge>
          <h3 className="text-h3 font-semibold text-ink truncate">{module.title}</h3>
        </div>

        <div className="flex items-center gap-1 flex-wrap shrink-0">
          <IconButton
            icon={ChevronUp}
            aria-label={`Move ${module.title} up`}
            disabled={index === 0 || isModuleMoving}
            onClick={() => onMoveModule(module.id, 'Up')}
          />
          <IconButton
            icon={ChevronDown}
            aria-label={`Move ${module.title} down`}
            disabled={index === totalModules - 1 || isModuleMoving}
            onClick={() => onMoveModule(module.id, 'Down')}
          />
          <IconButton
            icon={Pencil}
            aria-label={`Rename ${module.title}`}
            onClick={() => onEditModule(module)}
          />
          <IconButton
            icon={Trash2}
            variant="danger"
            aria-label={`Delete ${module.title}`}
            onClick={() => onDeleteModule(module)}
          />
          <Button
            variant="secondary"
            size="sm"
            icon={Plus}
            onClick={() => onAddLesson(module)}
            className="ml-1"
          >
            Add lesson
          </Button>
        </div>
      </div>

      {lessons.length === 0 ? (
        <div className="p-6 text-center space-y-3">
          <p className="text-small text-muted">No lessons in this module yet.</p>
          <Button variant="secondary" size="sm" icon={Plus} onClick={() => onAddLesson(module)}>
            Add first lesson
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {lessons.map((lesson, lessonIdx) => {
            const TypeIcon = LESSON_ICONS[lesson.type] || FileText;
            const durationLabel = formatDuration(lesson.durationMinutes);
            const isLessonMoving = movingLessonId === lesson.id;

            return (
              <li
                key={lesson.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-surface/60 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-control bg-primary-tint text-primary flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                    <TypeIcon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-small font-semibold text-ink truncate">{lesson.title}</p>
                    <p className="text-caption text-muted">
                      {lesson.type}
                      {durationLabel ? ` · ${durationLabel}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                  <IconButton
                    icon={ChevronUp}
                    aria-label={`Move lesson ${lesson.title} up`}
                    disabled={lessonIdx === 0 || isLessonMoving}
                    onClick={() => onMoveLesson(lesson.id, 'Up')}
                  />
                  <IconButton
                    icon={ChevronDown}
                    aria-label={`Move lesson ${lesson.title} down`}
                    disabled={lessonIdx === lessons.length - 1 || isLessonMoving}
                    onClick={() => onMoveLesson(lesson.id, 'Down')}
                  />
                  <IconButton
                    icon={Pencil}
                    aria-label={`Edit lesson ${lesson.title}`}
                    onClick={() => onEditLesson(module, lesson)}
                  />
                  <IconButton
                    icon={Trash2}
                    variant="danger"
                    aria-label={`Delete lesson ${lesson.title}`}
                    onClick={() => onDeleteLesson(module, lesson)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
