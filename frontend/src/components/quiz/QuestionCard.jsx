import { cn } from '../../utils/cn.js';
import { Badge } from '../ui/Badge.jsx';
import { Card } from '../ui/Card.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { Radio } from '../ui/Radio.jsx';

export function QuestionCard({ question, index, selectedIds = [], onSelectOption }) {
  const isMultiple = question.type === 'MultipleChoice';
  const hint = isMultiple ? 'Select all that apply' : 'Select one answer';

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-control bg-primary-tint text-primary text-caption font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
            {index + 1}
          </span>
          <span className="text-caption font-medium text-muted">{hint}</span>
        </div>

        <Badge variant="neutral" className="tabular-nums">
          {question.points} {question.points === 1 ? 'pt' : 'pts'}
        </Badge>
      </div>

      <h2 className="text-h3 font-semibold text-ink">{question.text}</h2>

      <div className="space-y-2.5 pt-1">
        {question.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <label
              key={option.id}
              className={cn(
                'flex items-center justify-between gap-3 p-3.5 rounded-control cursor-pointer transition-colors duration-150',
                isSelected
                  ? 'border-2 border-primary bg-primary-tint'
                  : 'border border-line bg-white hover:bg-surface',
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                {isMultiple ? (
                  <Checkbox
                    checked={isSelected}
                    onChange={() => onSelectOption(question, option.id)}
                  />
                ) : (
                  <Radio
                    name={`question-${question.id}`}
                    checked={isSelected}
                    onChange={() => onSelectOption(question, option.id)}
                  />
                )}
                <span className={cn('text-small text-ink', isSelected && 'font-medium')}>
                  {option.text}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </Card>
  );
}
