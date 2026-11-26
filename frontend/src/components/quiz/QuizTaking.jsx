import { useState } from 'react';
import { computeProgressPercent } from '../../utils/progress.js';
import { Button } from '../ui/Button.jsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { ProgressBar } from '../ui/ProgressBar.jsx';
import { QuestionCard } from './QuestionCard.jsx';

export function QuizTaking({
  attempt,
  selections,
  onSelectOption,
  onSubmit,
  isSubmitting,
  submitError,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const questions = attempt.questions || [];
  const totalCount = questions.length;
  const answeredCount = questions.filter((q) => {
    const picked = selections[q.id];
    return Array.isArray(picked) && picked.length > 0;
  }).length;
  const unansweredCount = totalCount - answeredCount;
  const progressValue = computeProgressPercent(answeredCount, totalCount);

  function handlePrimarySubmitClick() {
    if (isSubmitting) return;
    if (unansweredCount > 0) {
      setConfirmOpen(true);
    } else {
      onSubmit();
    }
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="sticky top-16 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white border-b border-line shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-small font-semibold text-ink truncate">{attempt.title}</p>
            {attempt.resumed && (
              <p className="text-caption text-primary font-medium">Resumed open attempt</p>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:w-44">
              <ProgressBar value={progressValue} showLabel={false} ariaLabel="Questions answered" />
            </div>
            <span className="text-small font-semibold text-ink whitespace-nowrap tabular-nums">
              {answeredCount} of {totalCount} answered
            </span>
          </div>
        </div>
      </div>

      {submitError && <InlineAlert variant="danger">{submitError}</InlineAlert>}

      <div className="space-y-4">
        {questions.map((question, idx) => (
          <QuestionCard
            key={question.id}
            question={question}
            index={idx}
            selectedIds={selections[question.id] || []}
            onSelectOption={onSelectOption}
          />
        ))}
      </div>

      <div className="sticky bottom-4 z-20 bg-white border border-line rounded-card shadow-dropdown p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-small text-muted tabular-nums">
          {answeredCount} of {totalCount} answered
        </span>
        <Button variant="primary" loading={isSubmitting} onClick={handlePrimarySubmitClick}>
          Submit quiz
        </Button>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (isSubmitting) return;
          setConfirmOpen(false);
          await onSubmit();
        }}
        variant="info"
        title="Submit with unanswered questions?"
        description={`You left ${unansweredCount} ${
          unansweredCount === 1 ? 'question' : 'questions'
        } unanswered. Unanswered questions receive 0 points.`}
        confirmLabel="Submit quiz"
        cancelLabel="Review answers"
        loading={isSubmitting}
      />
    </div>
  );
}
