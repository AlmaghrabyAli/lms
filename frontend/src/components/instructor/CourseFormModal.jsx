import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { COURSE_LEVELS } from '../../constants/roles.js';
import { isValidHttpUrl } from '../../utils/validation.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

export function CourseFormModal({
  isOpen,
  onClose,
  initialCourse = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <CourseFormModalInner
      key={initialCourse?.id ?? 'new'}
      onClose={onClose}
      initialCourse={initialCourse}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function CourseFormModalInner({ onClose, initialCourse, onSubmit, loading }) {
  const isEdit = Boolean(initialCourse);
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
      title: initialCourse?.title || '',
      description: initialCourse?.description || '',
      category: initialCourse?.category || '',
      level: initialCourse?.level || 'Beginner',
      thumbnailUrl: initialCourse?.thumbnailUrl || '',
    },
  });

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    const trimmedThumb = (values.thumbnailUrl || '').trim();
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      level: values.level,
      thumbnailUrl: trimmedThumb || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      const leftover = applyServerErrors(err, setError, [
        'title',
        'description',
        'category',
        'level',
        'thumbnailUrl',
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
      title={isEdit ? 'Edit course details' : 'Create new course'}
      size={520}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="course-form" loading={loading}>
            {isEdit ? 'Save changes' : 'Create course'}
          </Button>
        </>
      }
    >
      <form
        id="course-form"
        onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
        noValidate
        className="space-y-4"
      >
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField id="course-title" label="Course title" required error={errors.title?.message}>
          <Input
            id="course-title"
            placeholder="e.g. Introduction to Web Development"
            error={Boolean(errors.title)}
            {...register('title', {
              required: 'Course title is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.COURSE_TITLE_MIN) {
                  return `Title must be at least ${VALIDATION_LIMITS.COURSE_TITLE_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.COURSE_TITLE_MAX) {
                  return `Title must be ${VALIDATION_LIMITS.COURSE_TITLE_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <FormField
          id="course-description"
          label="Description"
          required
          error={errors.description?.message}
        >
          <Textarea
            id="course-description"
            rows={4}
            placeholder="Describe what students will learn and build..."
            error={Boolean(errors.description)}
            {...register('description', {
              required: 'Description is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.COURSE_DESCRIPTION_MIN) {
                  return `Description must be at least ${VALIDATION_LIMITS.COURSE_DESCRIPTION_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.COURSE_DESCRIPTION_MAX) {
                  return `Description must be ${VALIDATION_LIMITS.COURSE_DESCRIPTION_MAX} characters or fewer.`;
                }
                return true;
              },
            })}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            id="course-category"
            label="Category"
            required
            error={errors.category?.message}
          >
            <Input
              id="course-category"
              placeholder="e.g. Web Development"
              error={Boolean(errors.category)}
              {...register('category', {
                required: 'Category is required.',
                validate: (v) => {
                  const len = (v || '').trim().length;
                  if (len < VALIDATION_LIMITS.COURSE_CATEGORY_MIN) {
                    return `Category must be at least ${VALIDATION_LIMITS.COURSE_CATEGORY_MIN} characters.`;
                  }
                  if (len > VALIDATION_LIMITS.COURSE_CATEGORY_MAX) {
                    return `Category must be ${VALIDATION_LIMITS.COURSE_CATEGORY_MAX} characters or fewer.`;
                  }
                  return true;
                },
              })}
            />
          </FormField>

          <FormField id="course-level" label="Level" required error={errors.level?.message}>
            <Select
              id="course-level"
              error={Boolean(errors.level)}
              {...register('level', { required: 'Level is required.' })}
            >
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField
          id="course-thumbnail"
          label="Thumbnail URL"
          helper="Optional image URL starting with https:// or http://"
          error={errors.thumbnailUrl?.message}
        >
          <Input
            id="course-thumbnail"
            type="url"
            placeholder="https://example.com/course-cover.jpg"
            error={Boolean(errors.thumbnailUrl)}
            {...register('thumbnailUrl', {
              validate: (v) => {
                const trimmed = (v || '').trim();
                if (!trimmed) return true;
                if (trimmed.length > VALIDATION_LIMITS.URL_MAX) {
                  return `Thumbnail URL must be ${VALIDATION_LIMITS.URL_MAX} characters or fewer.`;
                }
                if (!isValidHttpUrl(trimmed)) {
                  return 'Thumbnail URL must start with http:// or https://.';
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
