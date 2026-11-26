import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage } from '../../api/errors.js';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { Button } from '../ui/Button.jsx';
import { FormField } from '../ui/FormField.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';

export function ModuleFormModal({
  isOpen,
  onClose,
  initialModule = null,
  onSubmit,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <ModuleFormModalInner
      key={initialModule?.id ?? 'new'}
      onClose={onClose}
      initialModule={initialModule}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function ModuleFormModalInner({ onClose, initialModule, onSubmit, loading }) {
  const isEdit = Boolean(initialModule);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: { title: initialModule?.title || '' },
  });

  async function handleFormSubmit(values) {
    if (loading) return;
    setServerError(null);
    try {
      await onSubmit({ title: values.title.trim() });
    } catch (err) {
      const leftover = applyServerErrors(err, setError, ['title']);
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
      title={isEdit ? 'Rename module' : 'Add module'}
      size={440}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" form="module-form" loading={loading}>
            {isEdit ? 'Save title' : 'Add module'}
          </Button>
        </>
      }
    >
      <form
        id="module-form"
        onSubmit={handleSubmit(handleFormSubmit, handleFormInvalid)}
        noValidate
        className="space-y-4"
      >
        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <FormField id="module-title" label="Module title" required error={errors.title?.message}>
          <Input
            id="module-title"
            placeholder="e.g. Getting started"
            error={Boolean(errors.title)}
            {...register('title', {
              required: 'Module title is required.',
              validate: (v) => {
                const len = (v || '').trim().length;
                if (len < VALIDATION_LIMITS.MODULE_TITLE_MIN) {
                  return `Title must be at least ${VALIDATION_LIMITS.MODULE_TITLE_MIN} characters.`;
                }
                if (len > VALIDATION_LIMITS.MODULE_TITLE_MAX) {
                  return `Title must be ${VALIDATION_LIMITS.MODULE_TITLE_MAX} characters or fewer.`;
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
