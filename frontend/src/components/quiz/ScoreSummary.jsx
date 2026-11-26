import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { formatDateTime } from '../../utils/dates.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';

export function ScoreSummary({ result, canRetake }) {
  const passed = Boolean(result.passed);

  return (
    <Card className="p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
      <div
        className={cn(
          'w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center tabular-nums',
          passed
            ? 'bg-success-tint border-success-border text-success-ink'
            : 'bg-danger-tint border-danger-border text-danger-ink',
        )}
      >
        <span className="text-display font-bold leading-none">{result.scorePercent}%</span>
        <span className="text-caption font-semibold uppercase tracking-wider mt-1">Score</span>
      </div>

      <Badge variant={passed ? 'success' : 'danger'} icon={passed ? CheckCircle2 : XCircle}>
        {passed ? 'Passed' : 'Failed'}
      </Badge>

      <div className="space-y-1">
        <h2 className="text-h2 font-semibold text-ink">{result.quizTitle}</h2>
        <p className="text-small text-muted tabular-nums">
          Pass mark {result.passingScorePercent}% · {result.earnedPoints} of {result.totalPoints}{' '}
          points
        </p>
        <p className="text-caption text-muted">Submitted {formatDateTime(result.submittedAt)}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm pt-2">
        <Button
          as={Link}
          to={`/learn/${result.courseId}`}
          variant="primary"
          fullWidth
          icon={ArrowLeft}
          className="w-full sm:w-auto flex-1"
        >
          Back to course
        </Button>

        {canRetake && (
          <Button
            as={Link}
            to={`/quizzes/${result.quizId}`}
            variant="secondary"
            fullWidth
            icon={RotateCcw}
            className="w-full sm:w-auto flex-1"
          >
            Try again
          </Button>
        )}
      </div>
    </Card>
  );
}
