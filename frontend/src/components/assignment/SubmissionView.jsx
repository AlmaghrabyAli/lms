import { ExternalLink, Lock, Pencil } from 'lucide-react';
import { formatDateTime } from '../../utils/dates.js';
import { formatScore } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';

export function SubmissionView({ submission, isGraded, isPreviewMode, onEdit }) {
  return (
    <Card className="space-y-6">
      {isGraded ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-line">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="success">Graded</Badge>
              {submission.isLate && <Badge variant="danger">Late</Badge>}
            </div>
            <p className="text-small text-muted">Graded on {formatDateTime(submission.gradedAt)}</p>
            <p className="text-caption text-muted">
              Submitted on {formatDateTime(submission.submittedAt)}
            </p>
          </div>

          <div className="bg-surface border border-line rounded-card px-5 py-3 text-left sm:text-right shrink-0">
            <p className="text-caption uppercase tracking-wider font-semibold text-muted">Score</p>
            <p className="text-h1 font-bold text-success-ink tabular-nums">
              {formatScore(submission.score, submission.maxScore)}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-line">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary">Submitted</Badge>
              {submission.isLate && <Badge variant="danger">Late</Badge>}
            </div>
            <p className="text-small text-muted">
              Submitted on {formatDateTime(submission.submittedAt)}
            </p>
          </div>

          {!isPreviewMode && (
            <Button variant="secondary" icon={Pencil} onClick={onEdit}>
              Edit submission
            </Button>
          )}
        </div>
      )}

      {isGraded && submission.feedback && (
        <div className="space-y-2">
          <h3 className="text-small font-semibold text-ink">Instructor feedback</h3>
          <blockquote className="bg-surface border border-line rounded-card p-4 text-body text-ink">
            {submission.feedback}
          </blockquote>
        </div>
      )}

      <div className="space-y-4">
        {submission.textContent && (
          <div className="space-y-1.5">
            <p className="text-small font-semibold text-ink">Written answer</p>
            <div className="bg-surface border border-line rounded-control p-4 text-small text-ink whitespace-pre-wrap break-words">
              {submission.textContent}
            </div>
          </div>
        )}

        {submission.linkUrl && (
          <div className="space-y-1.5">
            <p className="text-small font-semibold text-ink">Submitted link</p>
            <a
              href={submission.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3.5 rounded-control border border-line bg-surface hover:bg-primary-tint hover:border-primary-border transition-colors"
            >
              <span className="text-small font-medium text-primary truncate">
                {submission.linkUrl}
              </span>
              <ExternalLink
                className="w-4 h-4 text-primary shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </div>
        )}
      </div>

      {isGraded && (
        <InlineAlert variant="info">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>A graded submission can&apos;t be changed.</span>
          </span>
        </InlineAlert>
      )}
    </Card>
  );
}
