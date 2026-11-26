import { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getErrorMessage, normalizeError } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { validateQuestionPayload } from '../../utils/validation.js';
import { Button } from '../ui/Button.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { FormField } from '../ui/FormField.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Radio } from '../ui/Radio.jsx';
import { SegmentedControl } from '../ui/SegmentedControl.jsx';
import { Textarea } from '../ui/Textarea.jsx';

const QUESTION_TYPE_OPTIONS = [
  { value: 'SingleChoice', label: 'Single choice' },
  { value: 'MultipleChoice', label: 'Multiple choice' },
  { value: 'TrueFalse', label: 'True / False' },
];

let nextTempKey = 1;
function createOption(text = '', isCorrect = false) {
  nextTempKey += 1;
  return { key: `opt-${nextTempKey}`, text, isCorrect };
}

export function QuestionFormModal({
  isOpen,
  onClose,
  initialQuestion = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <QuestionFormModalInner
      key={initialQuestion?.id ?? 'new'}
      onClose={onClose}
      initialQuestion={initialQuestion}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function QuestionFormModalInner({ onClose, initialQuestion, onSubmit, loading }) {
  const isEdit = Boolean(initialQuestion);
  const [text, setText] = useState(initialQuestion?.text || '');
  const [type, setType] = useState(initialQuestion?.type || 'SingleChoice');
  const [points, setPoints] = useState(
    initialQuestion?.points !== undefined ? String(initialQuestion.points) : '1',
  );
  const [options, setOptions] = useState(() =>
    initialQuestion
      ? (initialQuestion.options || []).map((o) => createOption(o.text, Boolean(o.isCorrect)))
      : [createOption('', true), createOption('', false)],
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  const textRef = useRef(null);
  const pointsRef = useRef(null);
  const optionRefs = useRef([]);

  function handleTypeChange(nextType) {
    setType(nextType);
    setErrors((prev) => ({ ...prev, options: undefined }));

    if (nextType === 'TrueFalse') {
      const trueWasCorrect = options.some(
        (o) => o.text.trim().toLowerCase() === 'true' && o.isCorrect,
      );
      const falseWasCorrect = options.some(
        (o) => o.text.trim().toLowerCase() === 'false' && o.isCorrect,
      );
      const trueIsCorrect = falseWasCorrect && !trueWasCorrect ? false : true;
      setOptions([createOption('True', trueIsCorrect), createOption('False', !trueIsCorrect)]);
      return;
    }

    if (nextType === 'SingleChoice') {
      const firstCorrectIdx = options.findIndex((o) => o.isCorrect);
      setOptions((prev) =>
        prev.map((o, idx) => ({
          ...o,
          isCorrect: firstCorrectIdx === -1 ? idx === 0 : idx === firstCorrectIdx,
        })),
      );
    }
  }

  function handleOptionTextChange(idx, value) {
    setOptions((prev) => prev.map((opt, i) => (i === idx ? { ...opt, text: value } : opt)));
    if (errors.options) {
      setErrors((prev) => ({ ...prev, options: undefined }));
    }
  }

  function handleCorrectChange(idx) {
    if (type === 'MultipleChoice') {
      setOptions((prev) =>
        prev.map((opt, i) => (i === idx ? { ...opt, isCorrect: !opt.isCorrect } : opt)),
      );
    } else {
      setOptions((prev) => prev.map((opt, i) => ({ ...opt, isCorrect: i === idx })));
    }
    if (errors.options) {
      setErrors((prev) => ({ ...prev, options: undefined }));
    }
  }

  function handleAddOption() {
    if (options.length >= VALIDATION_LIMITS.OPTIONS_MAX) return;
    setOptions((prev) => [...prev, createOption('', false)]);
  }

  function handleRemoveOption(idx) {
    if (options.length <= VALIDATION_LIMITS.OPTIONS_MIN) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setServerError(null);

    const payload = {
      text: text.trim(),
      type,
      points: Number(points),
      options: options.map((o) => ({
        text: o.text.trim(),
        isCorrect: Boolean(o.isCorrect),
      })),
    };

    const validationErrors = validateQuestionPayload(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.text) {
        textRef.current?.focus();
      } else if (validationErrors.points) {
        pointsRef.current?.focus();
      } else if (validationErrors.options) {
        const emptyIdx = payload.options.findIndex((o) => !o.text);
        const focusIdx = emptyIdx >= 0 ? emptyIdx : 0;
        optionRefs.current[focusIdx]?.focus();
      }
      return;
    }

    setErrors({});
    try {
      await onSubmit(payload);
    } catch (err) {
      const normalized = normalizeError(err);
      if (normalized.fieldErrors && Object.keys(normalized.fieldErrors).length > 0) {
        setErrors(normalized.fieldErrors);
      }
      setServerError(getErrorMessage(err));
    }
  }

  const isTrueFalse = type === 'TrueFalse';

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Edit question' : 'Add question'}
      size={640}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="question-form" loading={loading}>
            {isEdit ? 'Save question' : 'Add question'}
          </Button>
        </>
      }
    >
      <form id="question-form" onSubmit={handleFormSubmit} noValidate className="space-y-4">
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField id="question-text" label="Question text" required error={errors.text}>
          <Textarea
            ref={textRef}
            id="question-text"
            rows={3}
            className="min-h-[96px]"
            placeholder="Enter the question prompt..."
            value={text}
            error={Boolean(errors.text)}
            onChange={(e) => {
              setText(e.target.value);
              if (errors.text) setErrors((prev) => ({ ...prev, text: undefined }));
            }}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
          <div className="sm:col-span-2 space-y-1.5">
            <span className="block text-small font-semibold text-ink">Question type</span>
            <SegmentedControl
              options={QUESTION_TYPE_OPTIONS}
              value={type}
              onChange={handleTypeChange}
              ariaLabel="Question type"
              fullWidth
            />
          </div>

          <FormField id="question-points" label="Points" required error={errors.points}>
            <Input
              ref={pointsRef}
              id="question-points"
              type="number"
              min={VALIDATION_LIMITS.QUESTION_POINTS_MIN}
              max={VALIDATION_LIMITS.QUESTION_POINTS_MAX}
              step={1}
              suffix="pts"
              value={points}
              error={Boolean(errors.points)}
              onChange={(e) => {
                setPoints(e.target.value);
                if (errors.points) setErrors((prev) => ({ ...prev, points: undefined }));
              }}
            />
          </FormField>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-small font-semibold text-ink">
                Answer options <span className="text-danger">*</span>
              </span>
              <p className="text-caption text-muted">
                {type === 'MultipleChoice'
                  ? 'Select all correct answers.'
                  : 'Select the single correct answer.'}
              </p>
            </div>
            {!isTrueFalse && (
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                disabled={options.length >= VALIDATION_LIMITS.OPTIONS_MAX}
                onClick={handleAddOption}
              >
                Add option
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div key={opt.key} className="flex items-center gap-2.5">
                {type === 'MultipleChoice' ? (
                  <Checkbox
                    checked={opt.isCorrect}
                    onChange={() => handleCorrectChange(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                  />
                ) : (
                  <Radio
                    name="question-correct-option"
                    checked={opt.isCorrect}
                    onChange={() => handleCorrectChange(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                  />
                )}

                <Input
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  value={opt.text}
                  readOnly={isTrueFalse}
                  disabled={isTrueFalse}
                  error={Boolean(errors.options && !opt.text.trim())}
                  placeholder={`Option ${idx + 1}`}
                  aria-label={`Option ${idx + 1} text`}
                  onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                />

                {!isTrueFalse && (
                  <IconButton
                    icon={Trash2}
                    variant="danger"
                    aria-label={`Remove option ${idx + 1}`}
                    disabled={options.length <= VALIDATION_LIMITS.OPTIONS_MIN}
                    onClick={() => handleRemoveOption(idx)}
                  />
                )}
              </div>
            ))}
          </div>

          {errors.options && (
            <p role="alert" className="text-caption text-danger">
              {errors.options}
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
