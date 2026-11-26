import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../../utils/dates.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function AssignmentFormModal({
  isOpen,
  onClose,
  modules = [],
  initialAssignment = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <AssignmentFormModalInner
      key={initialAssignment?.id ?? 'new'}
      onClose={onClose}
      modules={modules}
      initialAssignment={initialAssignment}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function AssignmentFormModalInner({ onClose, modules, initialAssignment, onSubmit, loading }) {
  const isEdit = Boolean(initialAssignment);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      title: initialAssignment?.title || '',
      instructions: initialAssignment?.instructions || '',
      dueDate: toDateTimeLocalValue(initialAssignment?.dueDate),
      maxScore:
        initialAssignment?.maxScore !== undefined ? String(initialAssignment.maxScore) : '100',
      moduleId: initialAssignment?.moduleId ? String(initialAssignment.moduleId) : '',
    },
  });

  const dueDateValue = useWatch({ control, name: 'dueDate' });

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    const payload = {
      title: values.title.trim(),
      instructions: values.instructions.trim(),
      dueDate: values.dueDate ? fromDateTimeLocalValue(values.dueDate) : null,
      maxScore: Number(values.maxScore),
      moduleId: values.moduleId ? Number(values.moduleId) : null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const leftover = applyServerErrors(err, setError, [
        'title',
        'instructions',
        'dueDate',
        'maxScore',
        'moduleId',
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
      title={isEdit ? 'Edit assignment' : 'Create assignment'}
      size={560}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="assignment-form" loading={loading}>
            {isEdit ? 'Save assignment' : 'Create assignment'}
          </Button>
        </>
      }
    >
      <form
        id="assignment-form"
        onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
        noValidate
        className="space-y-4"
      >
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField
          id="assignment-title"
          label="Assignment title"
          required
          error={errors.title?.message}
        >
          <Input
            id="assignment-title"
            placeholder="e.g. Build your first web page"
            error={Boolean(errors.title)}
            {...register('title', {
              required: 'Assignment title is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.ASSIGNMENT_TITLE_MIN) {
                  return `Title must be at least ${VALIDATION_LIMITS.ASSIGNMENT_TITLE_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.ASSIGNMENT_TITLE_MAX) {
                  return `Title must be ${VALIDATION_LIMITS.ASSIGNMENT_TITLE_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <FormField
          id="assignment-instructions"
          label="Instructions"
          required
          error={errors.instructions?.message}
        >
          <Textarea
            id="assignment-instructions"
            rows={6}
            className="min-h-[160px]"
            placeholder="Explain what students should create and submit..."
            error={Boolean(errors.instructions)}
            {...register('instructions', {
              required: 'Instructions are required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.ASSIGNMENT_INSTRUCTIONS_MIN) {
                  return `Instructions must be at least ${VALIDATION_LIMITS.ASSIGNMENT_INSTRUCTIONS_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.ASSIGNMENT_INSTRUCTIONS_MAX) {
                  return `Instructions must be ${VALIDATION_LIMITS.ASSIGNMENT_INSTRUCTIONS_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            id="assignment-due-date"
            label="Due date (optional)"
            error={errors.dueDate?.message}
          >
            <div className="flex items-center gap-2">
              <Input
                id="assignment-due-date"
                type="datetime-local"
                error={Boolean(errors.dueDate)}
                {...register('dueDate')}
              />
              {dueDateValue && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setValue('dueDate', '', { shouldDirty: true })}
                >
                  Clear
                </Button>
              )}
            </div>
          </FormField>

          <FormField
            id="assignment-max-score"
            label="Max score"
            required
            error={errors.maxScore?.message}
          >
            <Input
              id="assignment-max-score"
              type="number"
              min={VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MIN}
              max={VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MAX}
              step={1}
              suffix="pts"
              error={Boolean(errors.maxScore)}
              {...register('maxScore', {
                required: 'Max score is required.',
                validate: (v) => {
                  const n = Number(v);
                  if (
                    !Number.isInteger(n) ||
                    n < VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MIN ||
                    n > VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MAX
                  ) {
                    return `Max score must be between ${VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MIN} and ${VALIDATION_LIMITS.ASSIGNMENT_MAX_SCORE_MAX}.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>
        </div>

        <FormField
          id="assignment-module"
          label="Module (optional)"
          error={errors.moduleId?.message}
        >
          <Select id="assignment-module" error={Boolean(errors.moduleId)} {...register('moduleId')}>
            <option value="">Course-level (no module)</option>
            {modules.map((m) => (
              <option key={m.id} value={String(m.id)}>
                Module {m.orderIndex}: {m.title}
              </option>
            ))}
          </Select>
        </FormField>
      </form>
    </Modal>
  );
}
