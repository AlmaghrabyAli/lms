import { Link } from 'react-router-dom';
import { Calendar, Award } from 'lucide-react';
import { formatDateTime, formatRelativeDue, isPast } from '../../utils/dates.js';
import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';

export function AssignmentDetails({ assignment, courseTitle }) {
  const submission = assignment.mySubmission;
  const due = assignment.dueDate;
  const overdueNotSubmitted = assignment.status === 'NotSubmitted' && due && isPast(due);

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-h3 font-semibold text-ink">Assignment details</h2>
        {assignment.status === 'Graded' ? (
          <Badge variant="success">Graded</Badge>
        ) : assignment.status === 'Submitted' ? (
          <Badge variant="primary">Submitted</Badge>
        ) : overdueNotSubmitted ? (
          <Badge variant="danger">Overdue</Badge>
        ) : (
          <Badge variant="neutral">Not submitted</Badge>
        )}
      </div>

      <dl className="space-y-4 text-small">
        <div className="flex items-start gap-3">
          <Calendar
            className="w-4 h-4 text-muted mt-0.5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <dt className="text-caption text-muted">Due date</dt>
            <dd className="text-ink font-medium">{due ? formatDateTime(due) : 'No due date'}</dd>
            {due && assignment.status === 'NotSubmitted' && (
              <div>
                <Badge variant={isPast(due) ? 'danger' : 'neutral'}>{formatRelativeDue(due)}</Badge>
              </div>
            )}
            {submission?.isLate && (
              <div>
                <Badge variant="danger">Late</Badge>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Award
            className="w-4 h-4 text-muted mt-0.5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <dt className="text-caption text-muted">Maximum score</dt>
            <dd className="text-ink font-medium tabular-nums">{assignment.maxScore} points</dd>
          </div>
        </div>
      </dl>

      <div className="pt-4 border-t border-line">
        <Link
          to={`/learn/${assignment.courseId}`}
          className="text-small font-semibold text-primary hover:underline"
        >
          Back to {courseTitle || 'course'}
        </Link>
      </div>
    </Card>
  );
}
