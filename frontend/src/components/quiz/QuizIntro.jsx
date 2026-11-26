import { Link } from 'react-router-dom';
import { Award, CheckCircle2, HelpCircle, Layers, RotateCcw } from 'lucide-react';
import { PATHS } from '../../routes/paths.js';
import { formatDateTime } from '../../utils/dates.js';
import { pluralize } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';

export function QuizIntro({
  quiz,
  attemptsData,
  attemptsError = false,
  onRetryAttempts,
  isPreviewMode,
  isStarting,
  startError,
  onStart,
}) {
  const noAttemptsLeft = quiz.attemptsLeft === 0;
  const hasInProgress = Boolean(quiz.inProgressAttemptId);
  const remainingAttempts =
    quiz.maxAttempts === null
      ? null
      : (quiz.attemptsLeft ?? Math.max(0, quiz.maxAttempts - quiz.attemptsUsed));
  const attemptsLabel =
    quiz.maxAttempts === null
      ? `${quiz.attemptsUsed} used (unlimited)`
      : `${quiz.attemptsUsed} of ${quiz.maxAttempts} used (${remainingAttempts} left)`;

  const submittedAttempts = (attemptsData?.attempts || []).filter((a) => a.submittedAt !== null);

  return (
    <div className="space-y-6">
      <Card className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {quiz.passed && <Badge variant="success">Passed</Badge>}
            {!quiz.passed && quiz.attemptsUsed > 0 && (
              <Badge variant="danger">Not yet passed</Badge>
            )}
            {quiz.attemptsUsed === 0 && <Badge variant="neutral">Not attempted</Badge>}
          </div>
          {quiz.description && <p className="text-body text-muted">{quiz.description}</p>}
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-card bg-surface border border-line tabular-nums">
          <div>
            <dt className="text-caption text-muted flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Questions</span>
            </dt>
            <dd className="text-h3 font-semibold text-ink mt-1">
              {pluralize(quiz.questionCount, 'question')}
            </dd>
          </div>

          <div>
            <dt className="text-caption text-muted flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Total points</span>
            </dt>
            <dd className="text-h3 font-semibold text-ink mt-1">
              {pluralize(quiz.totalPoints, 'pt')}
            </dd>
          </div>

          <div>
            <dt className="text-caption text-muted flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pass mark</span>
            </dt>
            <dd className="text-h3 font-semibold text-ink mt-1">{quiz.passingScorePercent}%</dd>
          </div>

          <div>
            <dt className="text-caption text-muted flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Attempts</span>
            </dt>
            <dd className="text-small font-semibold text-ink mt-1.5">{attemptsLabel}</dd>
          </div>
        </dl>

        {quiz.bestScorePercent !== null && (
          <InlineAlert variant={quiz.passed ? 'success' : 'info'}>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Your best score: <strong>{quiz.bestScorePercent}%</strong> (
                {quiz.passed ? 'Passed' : 'Below pass mark'})
              </span>
            </div>
          </InlineAlert>
        )}

        {isPreviewMode && (
          <InlineAlert variant="info">
            Preview mode: only students can complete lessons, take quizzes and submit assignments.
          </InlineAlert>
        )}

        {startError && <InlineAlert variant="danger">{startError}</InlineAlert>}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
          <Button as={Link} to={PATHS.learn(quiz.courseId)} variant="secondary">
            Back to course
          </Button>

          {!isPreviewMode && (
            <div>
              {noAttemptsLeft && !hasInProgress ? (
                <Button variant="primary" disabled>
                  No attempts left
                </Button>
              ) : (
                <Button variant="primary" loading={isStarting} onClick={onStart}>
                  {hasInProgress ? 'Resume attempt' : 'Start quiz'}
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      {!isPreviewMode && attemptsError && (
        <InlineAlert variant="danger">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>Could not load your past quiz attempts.</span>
            {onRetryAttempts && (
              <Button variant="secondary" size="sm" onClick={onRetryAttempts}>
                Retry
              </Button>
            )}
          </div>
        </InlineAlert>
      )}

      {!isPreviewMode && !attemptsError && submittedAttempts.length > 0 && (
        <Card className="space-y-4">
          <h2 className="text-h3 font-semibold text-ink">Past attempts</h2>
          <ul className="divide-y divide-line">
            {submittedAttempts.map((attempt, index) => (
              <li
                key={attempt.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-small font-semibold text-ink">
                    Attempt {submittedAttempts.length - index}
                  </p>
                  <p className="text-caption text-muted">
                    Submitted {formatDateTime(attempt.submittedAt)}
                  </p>
                </div>

                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-small font-semibold text-ink">{attempt.scorePercent}%</span>
                  <Badge variant={attempt.passed ? 'success' : 'danger'}>
                    {attempt.passed ? 'Passed' : 'Failed'}
                  </Badge>
                  <Link
                    to={PATHS.quizResult(quiz.id, attempt.id)}
                    className="text-small font-semibold text-primary hover:underline"
                  >
                    View result
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
