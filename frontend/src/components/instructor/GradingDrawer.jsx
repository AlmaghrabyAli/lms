import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ExternalLink } from 'lucide-react';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { formatDateTime } from '../../utils/dates.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Drawer } from '../ui/Drawer.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function GradingDrawer({
  isOpen,
  onClose,
  submission,
  maxScore = 100,
  onSubmit,
  loading = false,
}) {
  if (!isOpen || !submission) return null;

  return (
    <GradingDrawerInner
      key={submission.submissionId}
      onClose={onClose}
      submission={submission}
      maxScore={maxScore}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function GradingDrawerInner({ onClose, submission, maxScore, onSubmit, loading }) {
  const [serverError, setServerError] = useState(null);
  const isUpdate = Boolean(submission.gradedAt);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      score:
        submission.score !== null && submission.score !== undefined ? String(submission.score) : '',
      feedback: submission.feedback || '',
    },
  });

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    const payload = {
      score: Number(values.score),
      feedback: (values.feedback || '').trim() || null,
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      const leftover = applyServerErrors(err, setError, ['score', 'feedback']);
      setServerError(leftover || getErrorMessage(err));
    }
  }

  function handleFormInvalid(fieldErrors) {
    const firstKey = Object.keys(fieldErrors)[0];
    if (firstKey) setFocus(firstKey);
  }

  return (
    <Drawer
      isOpen
      onClose={onClose}
      side="right"
      busy={loading}
      title={isUpdate ? 'Update grade' : 'Grade submission'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="grading-drawer-form" loading={loading}>
            Save grade
          </Button>
        </>
      }
    >
      <div className="p-5 space-y-6">
        <div className="flex items-start gap-3 pb-4 border-b border-line">
          <Avatar name={submission.fullName} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-small font-semibold text-ink truncate">{submission.fullName}</p>
              {submission.isLate && <Badge variant="danger">Late</Badge>}
            </div>
            <p className="text-caption text-muted truncate">{submission.email}</p>
            <p className="text-caption text-muted mt-1">
              Submitted {formatDateTime(submission.submittedAt)}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {submission.textContent && (
            <div className="space-y-1.5">
              <span className="block text-caption font-semibold uppercase tracking-[0.04em] text-muted">
                Written work
              </span>
              <div className="p-3.5 rounded-control border border-line bg-surface text-small text-ink whitespace-pre-wrap break-words leading-6">
                {submission.textContent}
              </div>
            </div>
          )}

          {submission.linkUrl && (
            <div className="space-y-1.5">
              <span className="block text-caption font-semibold uppercase tracking-[0.04em] text-muted">
                Submitted link
              </span>
              <a
                href={submission.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-small font-medium text-primary hover:underline break-all"
              >
                <span>{submission.linkUrl}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <form
          id="grading-drawer-form"
          onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
          noValidate
          className="space-y-4 pt-4 border-t border-line"
        >
          {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

          <FormField id="grade-score" label="Score" required error={errors.score?.message}>
            <Input
              id="grade-score"
              type="number"
              min={0}
              max={maxScore}
              step={1}
              suffix={`/ ${maxScore}`}
              error={Boolean(errors.score)}
              {...register('score', {
                required: 'Score is required.',
                validate: (v) => {
                  const raw = String(v ?? '').trim();
                  if (!raw) return 'Score is required.';
                  const n = Number(raw);
                  if (!Number.isInteger(n) || n < 0 || n > maxScore) {
                    return `Score must be a whole number between 0 and ${maxScore}.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>

          <FormField
            id="grade-feedback"
            label="Feedback (optional)"
            error={errors.feedback?.message}
          >
            <Textarea
              id="grade-feedback"
              rows={5}
              placeholder="Share constructive notes for the student..."
              error={Boolean(errors.feedback)}
              {...register('feedback', {
                validate: (v) =>
                  (v || '').trim().length <= VALIDATION_LIMITS.FEEDBACK_MAX ||
                  `Feedback must be ${VALIDATION_LIMITS.FEEDBACK_MAX} characters or fewer.`,
              })}
            />
          </FormField>
        </form>
      </div>
    </Drawer>
  );
}
