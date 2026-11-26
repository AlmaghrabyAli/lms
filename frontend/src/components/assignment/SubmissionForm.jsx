import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage, normalizeError } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { isValidHttpUrl } from '../../utils/validation.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function SubmissionForm({
  initialSubmission,
  isEditing = false,
  onCancel,
  onSubmitWork,
  isSubmitting = false,
}) {
  const [bannerError, setBannerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      textContent: initialSubmission?.textContent || '',
      linkUrl: initialSubmission?.linkUrl || '',
    },
  });

  const onFormSubmit = async (values) => {
    if (isSubmitting) return;
    clearErrors();
    setBannerError('');
    const textContent = values.textContent?.trim() || null;
    const linkUrl = values.linkUrl?.trim() || null;

    if (!textContent && !linkUrl) {
      setError('textContent', {
        type: 'manual',
        message: 'Provide written work or a link before submitting.',
      });
      setFocus('textContent');
      return;
    }

    try {
      await onSubmitWork({ textContent, linkUrl });
    } catch (err) {
      if (normalizeError(err).status === 409) return;
      const msg = applyServerErrors(err, setError, ['textContent', 'linkUrl']);
      setBannerError(msg || getErrorMessage(err));
    }
  };

  const onInvalid = (fieldErrors) => {
    const firstKey = Object.keys(fieldErrors)[0];
    if (firstKey) setFocus(firstKey);
  };

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="text-h3 font-semibold text-ink">
          {isEditing ? 'Edit submission' : 'Your submission'}
        </h2>
        <p className="text-small text-muted mt-1">
          Provide your written answer, a link to your work, or both.
        </p>
      </div>

      {bannerError && !Object.keys(errors).length && (
        <InlineAlert variant="danger">{bannerError}</InlineAlert>
      )}

      <form onSubmit={handleSubmit(onFormSubmit, onInvalid)} noValidate className="space-y-4">
        <FormField
          id="textContent"
          label="Written answer"
          error={errors.textContent?.message}
          helper="Optional if you provide a link (up to 10,000 characters)."
        >
          <Textarea
            id="textContent"
            rows={6}
            placeholder="Write your response or paste code snippets here..."
            error={Boolean(errors.textContent)}
            {...register('textContent', {
              maxLength: {
                value: VALIDATION_LIMITS.SUBMISSION_TEXT_MAX,
                message: 'Written answer must be 10,000 characters or fewer.',
              },
            })}
          />
        </FormField>

        <FormField
          id="linkUrl"
          label="Link URL"
          error={errors.linkUrl?.message}
          helper="Optional link starting with http:// or https://"
        >
          <Input
            id="linkUrl"
            type="url"
            placeholder="https://github.com/username/project"
            error={Boolean(errors.linkUrl)}
            {...register('linkUrl', {
              maxLength: {
                value: VALIDATION_LIMITS.URL_MAX,
                message: 'Link URL must be 500 characters or fewer.',
              },
              validate: (val) => {
                const trimmed = val?.trim();
                if (!trimmed) return true;
                return (
                  isValidHttpUrl(trimmed) || 'Enter a valid URL starting with http:// or https://'
                );
              },
            })}
          />
        </FormField>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          {isEditing && onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isEditing ? 'Resubmit' : 'Submit assignment'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
