import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function QuizFormModal({
  isOpen,
  onClose,
  modules = [],
  initialQuiz = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <QuizFormModalInner
      key={initialQuiz?.id ?? 'new'}
      onClose={onClose}
      modules={modules}
      initialQuiz={initialQuiz}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function QuizFormModalInner({ onClose, modules, initialQuiz, onSubmit, loading }) {
  const isEdit = Boolean(initialQuiz);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      title: initialQuiz?.title || '',
      description: initialQuiz?.description || '',
      moduleId: initialQuiz?.moduleId ? String(initialQuiz.moduleId) : '',
      passingScorePercent:
        initialQuiz?.passingScorePercent !== undefined
          ? String(initialQuiz.passingScorePercent)
          : '60',
      maxAttempts:
        initialQuiz?.maxAttempts !== null && initialQuiz?.maxAttempts !== undefined
          ? String(initialQuiz.maxAttempts)
          : '',
    },
  });

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    const maxAttemptsRaw = String(values.maxAttempts ?? '').trim();
    const payload = {
      title: values.title.trim(),
      description: (values.description || '').trim() || null,
      moduleId: values.moduleId ? Number(values.moduleId) : null,
      passingScorePercent: Number(values.passingScorePercent),
      maxAttempts: maxAttemptsRaw ? Number(maxAttemptsRaw) : null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const leftover = applyServerErrors(err, setError, [
        'title',
        'description',
        'moduleId',
        'passingScorePercent',
        'maxAttempts',
      ]);
      setServerError(leftover || getErrorMessage(err));
    }
  }

  function handleFormInvalid(fieldErrors) {
    const firstKey = Object.keys(fieldErrors)[0];
    if (firstKey) setFocus(firstKey);
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Edit quiz settings' : 'Create quiz'}
      size={520}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="quiz-form" loading={loading}>
            {isEdit ? 'Save settings' : 'Create quiz'}
          </Button>
        </>
      }
    >
      <form
        id="quiz-form"
        onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
        noValidate
        className="space-y-4"
      >
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField id="quiz-title" label="Quiz title" required error={errors.title?.message}>
          <Input
            id="quiz-title"
            placeholder="e.g. Web basics quiz"
            error={Boolean(errors.title)}
            {...register('title', {
              required: 'Quiz title is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.QUIZ_TITLE_MIN) {
                  return `Title must be at least ${VALIDATION_LIMITS.QUIZ_TITLE_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.QUIZ_TITLE_MAX) {
                  return `Title must be ${VALIDATION_LIMITS.QUIZ_TITLE_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <FormField
          id="quiz-description"
          label="Description (optional)"
          error={errors.description?.message}
        >
          <Textarea
            id="quiz-description"
            rows={3}
            className="min-h-[90px]"
            placeholder="Short summary shown to students before starting..."
            error={Boolean(errors.description)}
            {...register('description', {
              validate: (v) =>
                (v || '').trim().length <= VALIDATION_LIMITS.QUIZ_DESCRIPTION_MAX ||
                `Description must be ${VALIDATION_LIMITS.QUIZ_DESCRIPTION_MAX} characters or fewer.`,
            })}
          />
        </FormField>

        <FormField id="quiz-module" label="Module (optional)" error={errors.moduleId?.message}>
          <Select id="quiz-module" error={Boolean(errors.moduleId)} {...register('moduleId')}>
            <option value="">Course-level (no module)</option>
            {modules.map((m) => (
              <option key={m.id} value={String(m.id)}>
                Module {m.orderIndex}: {m.title}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            id="quiz-passing"
            label="Pass mark"
            required
            error={errors.passingScorePercent?.message}
          >
            <Input
              id="quiz-passing"
              type="number"
              min={VALIDATION_LIMITS.PASSING_SCORE_MIN}
              max={VALIDATION_LIMITS.PASSING_SCORE_MAX}
              step={1}
              suffix="%"
              error={Boolean(errors.passingScorePercent)}
              {...register('passingScorePercent', {
                required: 'Pass mark is required.',
                validate: (v) => {
                  const n = Number(v);
                  if (
                    !Number.isInteger(n) ||
                    n < VALIDATION_LIMITS.PASSING_SCORE_MIN ||
                    n > VALIDATION_LIMITS.PASSING_SCORE_MAX
                  ) {
                    return `Pass mark must be between ${VALIDATION_LIMITS.PASSING_SCORE_MIN}% and ${VALIDATION_LIMITS.PASSING_SCORE_MAX}%.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>

          <FormField
            id="quiz-max-attempts"
            label="Max attempts"
            helper="Leave blank for unlimited"
            error={errors.maxAttempts?.message}
          >
            <Input
              id="quiz-max-attempts"
              type="number"
              min={VALIDATION_LIMITS.MAX_ATTEMPTS_MIN}
              max={VALIDATION_LIMITS.MAX_ATTEMPTS_MAX}
              step={1}
              placeholder="Unlimited"
              error={Boolean(errors.maxAttempts)}
              {...register('maxAttempts', {
                validate: (v) => {
                  const raw = String(v ?? '').trim();
                  if (!raw) return true;
                  const n = Number(raw);
                  if (
                    !Number.isInteger(n) ||
                    n < VALIDATION_LIMITS.MAX_ATTEMPTS_MIN ||
                    n > VALIDATION_LIMITS.MAX_ATTEMPTS_MAX
                  ) {
                    return `Enter a whole number between ${VALIDATION_LIMITS.MAX_ATTEMPTS_MIN} and ${VALIDATION_LIMITS.MAX_ATTEMPTS_MAX}.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>
        </div>
      </form>
    </Modal>
  );
}
