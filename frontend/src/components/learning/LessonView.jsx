import { ExternalLink, FileText, Globe, Link as LinkIcon, PlayCircle } from 'lucide-react';
import { formatDuration, getHostname } from '../../utils/format.js';
import { isValidYouTubeUrl } from '../../utils/validation.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { Markdown } from '../ui/Markdown.jsx';

const LESSON_TYPE_META = {
  Video: { label: 'Video lesson', Icon: PlayCircle },
  Text: { label: 'Reading lesson', Icon: FileText },
  Link: { label: 'External resource', Icon: LinkIcon },
};

export function LessonView({ lesson, headingRef }) {
  const meta = LESSON_TYPE_META[lesson.type] || LESSON_TYPE_META.Text;
  const duration = formatDuration(lesson.durationMinutes);

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="primary" icon={meta.Icon}>
            {meta.label}
          </Badge>
          {duration && <span className="text-small text-muted tabular-nums">{duration}</span>}
        </div>

        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-[28px] leading-[36px] md:text-h1 font-bold text-ink focus:outline-none"
        >
          {lesson.title}
        </h1>
      </div>

      {lesson.type === 'Video' && (
        <div className="w-full aspect-video bg-ink rounded-card overflow-hidden border border-line shadow-card">
          {lesson.videoUrl && isValidYouTubeUrl(lesson.videoUrl) ? (
            <iframe
              src={lesson.videoUrl}
              title={lesson.title}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-subtle text-small px-4 text-center">
              Video URL is unavailable or invalid for this lesson.
            </div>
          )}
        </div>
      )}

      {lesson.type === 'Text' && (
        <Card>
          <Markdown content={lesson.content || 'No lesson text provided.'} />
        </Card>
      )}

      {lesson.type === 'Link' && (
        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-control bg-primary-tint text-primary flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-caption uppercase tracking-wider font-semibold text-muted">
                External resource
              </p>
              <p className="text-h3 font-semibold text-ink truncate mt-0.5">
                {getHostname(lesson.externalUrl) || 'Resource link'}
              </p>
              {lesson.externalUrl && (
                <p className="text-small text-muted break-all mt-1">{lesson.externalUrl}</p>
              )}
            </div>
          </div>

          {lesson.externalUrl && (
            <div>
              <Button
                as="a"
                href={lesson.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                icon={ExternalLink}
              >
                Open resource
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
