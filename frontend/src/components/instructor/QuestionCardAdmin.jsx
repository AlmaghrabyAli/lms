import { CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { pluralize } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';
import { IconButton } from '../ui/IconButton.jsx';

const TYPE_LABELS = {
  SingleChoice: 'Single choice',
  MultipleChoice: 'Multiple choice',
  TrueFalse: 'True / False',
};

export function QuestionCardAdmin({ question, index, isLocked = false, onEdit, onDelete }) {
  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Q{index + 1}</Badge>
            <Badge variant="neutral">{TYPE_LABELS[question.type] || question.type}</Badge>
            <span className="text-caption font-semibold text-muted tabular-nums">
              {pluralize(question.points, 'pt', 'pts')}
            </span>
          </div>
          <p className="text-body font-semibold text-ink">{question.text}</p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <IconButton
            icon={Pencil}
            aria-label={`Edit question ${index + 1}`}
            disabled={isLocked}
            title={isLocked ? 'Quiz is locked once attempts exist' : 'Edit question'}
            onClick={() => onEdit(question)}
          />
          <IconButton
            icon={Trash2}
            variant="danger"
            aria-label={`Delete question ${index + 1}`}
            disabled={isLocked}
            title={isLocked ? 'Quiz is locked once attempts exist' : 'Delete question'}
            onClick={() => onDelete(question)}
          />
        </div>
      </div>

      <ul className="space-y-2">
        {(question.options || []).map((opt) => (
          <li
            key={opt.id}
            className={cn(
              'px-3.5 py-2.5 rounded-control border flex items-center justify-between gap-3 text-small',
              opt.isCorrect
                ? 'bg-success-tint border-success-border text-ink font-medium'
                : 'bg-surface border-line text-ink',
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {opt.isCorrect && (
                <CheckCircle2
                  className="w-4 h-4 text-success shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              )}
              <span className="break-words">{opt.text}</span>
            </div>
            {opt.isCorrect && <Badge variant="success">Correct</Badge>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
