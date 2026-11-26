import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { isValidHttpUrl, isValidYouTubeUrl } from '../../utils/validation.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { SegmentedControl } from '../ui/SegmentedControl.jsx';
import { Textarea } from '../ui/Textarea.jsx';

const LESSON_TYPE_OPTIONS = [
  { value: 'Video', label: 'Video' },
  { value: 'Text', label: 'Text' },
  { value: 'Link', label: 'Link' },
];

export function LessonFormModal({
  isOpen,
  onClose,
  initialLesson = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <LessonFormModalInner
      key={initialLesson?.id ?? 'new'}
      onClose={onClose}
      initialLesson={initialLesson}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function LessonFormModalInner({ onClose, initialLesson, onSubmit, loading }) {
  const isEdit = Boolean(initialLesson);
  const [lessonType, setLessonType] = useState(initialLesson?.type || 'Video');
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      title: initialLesson?.title || '',
      videoUrl: initialLesson?.videoUrl || '',
      content: initialLesson?.content || '',
      externalUrl: initialLesson?.externalUrl || '',
      durationMinutes:
        initialLesson?.durationMinutes !== null && initialLesson?.durationMinutes !== undefined
          ? String(initialLesson.durationMinutes)
          : '',
    },
  });

  function handleTypeChange(nextType) {
    setLessonType(nextType);
    clearErrors(['videoUrl', 'content', 'externalUrl']);
  }

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    const durationRaw = String(values.durationMinutes ?? '').trim();
    const durationMinutes = durationRaw ? Number(durationRaw) : null;

    const payload = {
      title: values.title.trim(),
      type: lessonType,
      videoUrl: lessonType === 'Video' ? values.videoUrl.trim() : null,
      content: lessonType === 'Text' ? values.content.trim() : null,
      externalUrl: lessonType === 'Link' ? values.externalUrl.trim() : null,
      durationMinutes,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const leftover = applyServerErrors(err, setError, [
        'title',
        'videoUrl',
        'content',
        'externalUrl',
        'durationMinutes',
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
      title={isEdit ? 'Edit lesson' : 'Add lesson'}
      size={560}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="lesson-form" loading={loading}>
            {isEdit ? 'Save lesson' : 'Add lesson'}
          </Button>
        </>
      }
    >
      <form
        id="lesson-form"
        onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
        noValidate
        className="space-y-4"
      >
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField id="lesson-title" label="Lesson title" required error={errors.title?.message}>
          <Input
            id="lesson-title"
            placeholder="e.g. How the web works"
            error={Boolean(errors.title)}
            {...register('title', {
              required: 'Lesson title is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.LESSON_TITLE_MIN) {
                  return `Title must be at least ${VALIDATION_LIMITS.LESSON_TITLE_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.LESSON_TITLE_MAX) {
                  return `Title must be ${VALIDATION_LIMITS.LESSON_TITLE_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <div className="space-y-1.5">
          <span className="block text-small font-semibold text-ink">Lesson type</span>
          <SegmentedControl
            options={LESSON_TYPE_OPTIONS}
            value={lessonType}
            onChange={handleTypeChange}
            ariaLabel="Lesson type"
            fullWidth
          />
        </div>

        {lessonType === 'Video' && (
          <FormField
            id="lesson-video-url"
            label="YouTube video URL"
            required
            helper="YouTube URLs only (youtube.com/watch, youtu.be, embed, or shorts)"
            error={errors.videoUrl?.message}
          >
            <Input
              id="lesson-video-url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              error={Boolean(errors.videoUrl)}
              {...register('videoUrl', {
                required: 'YouTube video URL is required.',
                validate: (v) => isValidYouTubeUrl(v) || 'Only YouTube links are accepted.',
              })}
            />
          </FormField>
        )}

        {lessonType === 'Text' && (
          <FormField
            id="lesson-content"
            label="Lesson content"
            required
            helper="Markdown formatting is supported."
            error={errors.content?.message}
          >
            <Textarea
              id="lesson-content"
              rows={8}
              className="min-h-[200px]"
              placeholder="# Lesson heading&#10;&#10;Write clear study notes and code examples..."
              error={Boolean(errors.content)}
              {...register('content', {
                required: 'Lesson content is required.',
                validate: (v) => {
                  const len = (v || '').trim().length;
                  if (len === 0) return 'Lesson content is required.';
                  if (len > VALIDATION_LIMITS.LESSON_CONTENT_MAX) {
                    return `Content must be ${VALIDATION_LIMITS.LESSON_CONTENT_MAX} characters or fewer.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>
        )}

        {lessonType === 'Link' && (
          <FormField
            id="lesson-external-url"
            label="External resource URL"
            required
            helper="Must start with https:// or http://"
            error={errors.externalUrl?.message}
          >
            <Input
              id="lesson-external-url"
              type="url"
              placeholder="https://developer.mozilla.org/..."
              error={Boolean(errors.externalUrl)}
              {...register('externalUrl', {
                required: 'External URL is required.',
                validate: (v) => {
                  const trimmed = (v || '').trim();
                  if (!trimmed) return 'External URL is required.';
                  if (trimmed.length > VALIDATION_LIMITS.URL_MAX) {
                    return `URL must be ${VALIDATION_LIMITS.URL_MAX} characters or fewer.`;
                  }
                  if (!isValidHttpUrl(trimmed)) return 'URL must start with http:// or https://.';
                  return true;
                },
              })}
            />
          </FormField>
        )}

        <FormField
          id="lesson-duration"
          label="Duration (optional)"
          helper="Estimated length in minutes (1–1000)"
          error={errors.durationMinutes?.message}
        >
          <Input
            id="lesson-duration"
            type="number"
            min={VALIDATION_LIMITS.LESSON_DURATION_MIN}
            max={VALIDATION_LIMITS.LESSON_DURATION_MAX}
            step={1}
            suffix="min"
            placeholder="e.g. 10"
            error={Boolean(errors.durationMinutes)}
            {...register('durationMinutes', {
              validate: (v) => {
                const raw = String(v ?? '').trim();
                if (!raw) return true;
                const n = Number(raw);
                if (
                  !Number.isInteger(n) ||
                  n < VALIDATION_LIMITS.LESSON_DURATION_MIN ||
                  n > VALIDATION_LIMITS.LESSON_DURATION_MAX
                ) {
                  return `Duration must be a whole number between ${VALIDATION_LIMITS.LESSON_DURATION_MIN} and ${VALIDATION_LIMITS.LESSON_DURATION_MAX}.`;
                }
                return true;
              },
            })}
          />
        </FormField>
      </form>
    </Modal>
  );
}
