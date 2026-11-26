import { Check, X } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';

export function QuestionReview({ questions = [] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-h2 font-semibold text-ink">Review questions</h2>

      {questions.map((question, idx) => {
        const isCorrect = Boolean(question.isCorrect);
        return (
          <Card key={question.id} className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    'w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0',
                    isCorrect ? 'bg-success-tint text-success' : 'bg-danger-tint text-danger',
                  )}
                  aria-label={isCorrect ? 'Correct' : 'Incorrect'}
                >
                  {isCorrect ? (
                    <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <X className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                  )}
                </span>
                <span className="text-small font-semibold text-ink">Question {idx + 1}</span>
              </div>

              <Badge variant={isCorrect ? 'success' : 'danger'} className="tabular-nums">
                {question.earnedPoints} / {question.points} {question.points === 1 ? 'pt' : 'pts'}
              </Badge>
            </div>

            <p className="text-body font-medium text-ink">{question.text}</p>

            <div className="space-y-2 pt-1">
              {question.options.map((opt) => {
                const pickedAndRight = opt.wasSelected && opt.isCorrect;
                const pickedAndWrong = opt.wasSelected && !opt.isCorrect;
                const missedCorrect = !opt.wasSelected && opt.isCorrect;

                return (
                  <div
                    key={opt.id}
                    className={cn(
                      'p-3 rounded-control border flex flex-wrap items-center justify-between gap-2 text-small',
                      pickedAndRight && 'bg-success-tint border-success-border text-success-ink',
                      pickedAndWrong && 'bg-danger-tint border-danger-border text-danger-ink',
                      missedCorrect && 'bg-surface border-line text-ink',
                      !opt.wasSelected && !opt.isCorrect && 'bg-white border-line text-muted',
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {pickedAndRight && (
                        <Check className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                      )}
                      {pickedAndWrong && (
                        <X className="w-4 h-4 text-danger shrink-0" aria-hidden="true" />
                      )}
                      <span className={cn((pickedAndRight || pickedAndWrong) && 'font-medium')}>
                        {opt.text}
                      </span>
                    </span>

                    {pickedAndRight && <Badge variant="success">Your answer · Correct</Badge>}
                    {pickedAndWrong && <Badge variant="danger">Your answer · Incorrect</Badge>}
                    {missedCorrect && <Badge variant="success">Correct answer</Badge>}
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
