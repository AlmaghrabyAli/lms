import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileText,
  HelpCircle,
  Link as LinkIcon,
  PlayCircle,
} from 'lucide-react';
import { PATHS } from '../../routes/paths.js';
import { cn } from '../../utils/cn.js';
import { formatRelativeDue, isPast } from '../../utils/dates.js';
import { formatDuration } from '../../utils/format.js';
import { countModuleCompleted } from '../../utils/progress.js';
import { Badge } from '../ui/Badge.jsx';

const LESSON_ICON = {
  Video: PlayCircle,
  Text: FileText,
  Link: LinkIcon,
};

function QuizStatusBadge({ quiz }) {
  if (quiz.passed) {
    return <Badge variant="success">Best {quiz.bestScorePercent}%</Badge>;
  }
  if (quiz.inProgressAttemptId !== null && quiz.inProgressAttemptId !== undefined) {
    return <Badge variant="primary">In progress</Badge>;
  }
  if (quiz.attemptsUsed > 0) {
    return <Badge variant="danger">Failed</Badge>;
  }
  return <Badge variant="neutral">Not attempted</Badge>;
}

function AssignmentStatusBadge({ assignment }) {
  if (assignment.status === 'Graded') {
    return (
      <Badge variant="success">
        Graded {assignment.score} / {assignment.maxScore}
      </Badge>
    );
  }
  if (assignment.status === 'Submitted') {
    return <Badge variant="primary">Submitted</Badge>;
  }
  if (assignment.dueDate && isPast(assignment.dueDate)) {
    return <Badge variant="danger">Overdue</Badge>;
  }
  if (assignment.dueDate) {
    return <Badge variant="neutral">{formatRelativeDue(assignment.dueDate)}</Badge>;
  }
  return <Badge variant="neutral">Not submitted</Badge>;
}

export function PlayerSidebar({
  courseId,
  modules = [],
  currentLessonId,
  quizzes = [],
  assignments = [],
  onSelectItem,
  totalDurationMinutes = 0,
  totalLessons = 0,
}) {
  const [collapsedModules, setCollapsedModules] = useState(() => new Set());

  function toggleModule(moduleId) {
    setCollapsedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 border-b border-line hidden lg:block">
        <h2 className="text-h3 font-semibold text-ink">Course content</h2>
        <p className="text-caption text-muted mt-0.5 tabular-nums">
          {modules.length} {modules.length === 1 ? 'module' : 'modules'} · {totalLessons}{' '}
          {totalLessons === 1 ? 'lesson' : 'lessons'}
          {totalDurationMinutes > 0 ? ` · ${formatDuration(totalDurationMinutes)}` : ''}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {modules.map((mod, idx) => {
          const isCollapsed = collapsedModules.has(mod.id);
          const { completed, total } = countModuleCompleted(mod);
          const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];

          return (
            <div
              key={mod.id}
              className="border border-line rounded-card overflow-hidden bg-white shadow-card"
            >
              <button
                type="button"
                aria-expanded={!isCollapsed}
                onClick={() => toggleModule(mod.id)}
                className="w-full px-3.5 py-3 bg-surface hover:bg-neutral-tint/60 border-b border-line flex items-center justify-between gap-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-small font-semibold text-ink truncate">
                    Module {idx + 1}: {mod.title}
                  </span>
                </div>
                <span className="text-caption font-medium text-muted bg-white px-2 py-0.5 rounded-full border border-line shrink-0 tabular-nums">
                  {completed} / {total}
                </span>
              </button>

              {!isCollapsed && (
                <ul className="divide-y divide-line">
                  {lessons.map((lesson) => {
                    const isCurrent = Number(lesson.id) === Number(currentLessonId);
                    const TypeIcon = LESSON_ICON[lesson.type] || FileText;
                    const duration = formatDuration(lesson.durationMinutes);

                    return (
                      <li key={lesson.id}>
                        <Link
                          to={PATHS.learn(courseId, lesson.id)}
                          onClick={onSelectItem}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={cn(
                            'min-h-[52px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                            isCurrent
                              ? 'bg-primary-tint border-l-[3px] border-primary'
                              : 'hover:bg-surface',
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {lesson.isCompleted ? (
                              <span
                                className="w-5 h-5 rounded-full bg-success text-white inline-flex items-center justify-center shrink-0"
                                aria-label="Completed"
                              >
                                <Check
                                  className="w-3.5 h-3.5"
                                  strokeWidth={2.5}
                                  aria-hidden="true"
                                />
                              </span>
                            ) : isCurrent ? (
                              <span
                                className="w-5 h-5 rounded-full border-2 border-primary bg-white inline-flex items-center justify-center shrink-0"
                                aria-hidden="true"
                              >
                                <span className="w-2 h-2 rounded-full bg-primary" />
                              </span>
                            ) : (
                              <span
                                className="w-5 h-5 rounded-full border-2 border-line shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={cn(
                                'text-small truncate',
                                isCurrent ? 'font-semibold text-primary' : 'text-ink',
                              )}
                            >
                              {lesson.title}
                            </span>
                          </div>

                          <div
                            className={cn(
                              'flex items-center gap-1.5 text-caption shrink-0 tabular-nums',
                              isCurrent ? 'text-primary' : 'text-muted',
                            )}
                          >
                            <TypeIcon
                              className="w-3.5 h-3.5 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            {duration && <span>{duration}</span>}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}

        {quizzes.length > 0 && (
          <div className="border border-line rounded-card overflow-hidden bg-white shadow-card">
            <div className="px-3.5 py-3 bg-surface border-b border-line flex items-center justify-between">
              <span className="text-small font-semibold text-ink">Quizzes</span>
              <span className="text-caption text-muted tabular-nums">{quizzes.length}</span>
            </div>
            <ul className="divide-y divide-line">
              {quizzes.map((quiz) => (
                <li key={quiz.id}>
                  <Link
                    to={PATHS.quiz(quiz.id)}
                    onClick={onSelectItem}
                    className="min-h-[50px] px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <HelpCircle
                        className="w-4 h-4 text-muted shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="text-small text-ink truncate">{quiz.title}</span>
                    </div>
                    <QuizStatusBadge quiz={quiz} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {assignments.length > 0 && (
          <div className="border border-line rounded-card overflow-hidden bg-white shadow-card">
            <div className="px-3.5 py-3 bg-surface border-b border-line flex items-center justify-between">
              <span className="text-small font-semibold text-ink">Assignments</span>
              <span className="text-caption text-muted tabular-nums">{assignments.length}</span>
            </div>
            <ul className="divide-y divide-line">
              {assignments.map((assignment) => (
                <li key={assignment.id}>
                  <Link
                    to={PATHS.assignment(assignment.id)}
                    onClick={onSelectItem}
                    className="min-h-[50px] px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ClipboardList
                        className="w-4 h-4 text-muted shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="text-small text-ink truncate">{assignment.title}</span>
                    </div>
                    <AssignmentStatusBadge assignment={assignment} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
