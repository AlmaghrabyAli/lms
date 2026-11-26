import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Link as LinkIcon, PlayCircle } from 'lucide-react';
import { formatDuration, pluralize } from '../../utils/format.js';

const LESSON_TYPE_ICON = {
  Video: PlayCircle,
  Text: FileText,
  Link: LinkIcon,
};

export function OutlineAccordion({ modules = [] }) {
  const [openIds, setOpenIds] = useState(() =>
    modules.length > 0 ? new Set([modules[0].id]) : new Set(),
  );

  function toggleModule(moduleId) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  }

  if (modules.length === 0) {
    return (
      <div className="bg-white border border-line rounded-card p-6 text-small text-muted">
        No modules have been published yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {modules.map((mod, idx) => {
        const isOpen = openIds.has(mod.id);
        const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
        const totalMinutes = lessons.reduce((sum, l) => sum + (Number(l.durationMinutes) || 0), 0);

        return (
          <div
            key={mod.id}
            className="bg-white border border-line rounded-card shadow-card overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggleModule(mod.id)}
              className="w-full px-4 py-3.5 bg-surface hover:bg-neutral-tint/60 flex items-center justify-between gap-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isOpen ? (
                  <ChevronDown
                    className="w-4 h-4 text-muted shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronRight
                    className="w-4 h-4 text-muted shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span className="text-small font-semibold text-ink truncate">
                  Module {idx + 1}: {mod.title}
                </span>
              </div>

              <span className="text-caption text-muted whitespace-nowrap shrink-0 tabular-nums">
                {pluralize(lessons.length, 'lesson')}
                {totalMinutes > 0 ? ` · ${formatDuration(totalMinutes)}` : ''}
              </span>
            </button>

            {isOpen && (
              <ul className="divide-y divide-line border-t border-line">
                {lessons.map((lesson) => {
                  const Icon = LESSON_TYPE_ICON[lesson.type] || FileText;
                  const duration = formatDuration(lesson.durationMinutes);
                  return (
                    <li
                      key={lesson.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-small"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="w-4 h-4 text-muted shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span className="text-ink truncate">{lesson.title}</span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-caption text-muted tabular-nums">
                        <span>{lesson.type}</span>
                        {duration && <span>{duration}</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
