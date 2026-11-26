import { useId } from 'react';
import { AlertCircle, Info, Trash2 } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Button } from './Button.jsx';
import { Modal } from './Modal.jsx';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'info',
  destructive = false,
  loading = false,
}) {
  const headingId = useId();
  const isDanger = variant === 'danger' || destructive;
  const Icon = isDanger ? (variant === 'trash' ? Trash2 : AlertCircle) : Info;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy={headingId}
      size={440}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={isDanger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center pt-2">
        <div
          className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center mb-4',
            isDanger ? 'bg-danger-tint text-danger' : 'bg-primary-tint text-primary',
          )}
        >
          <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h3 id={headingId} className="text-h3 font-semibold text-ink">
          {title}
        </h3>
        {description && <p className="text-small text-muted mt-2 leading-5">{description}</p>}
      </div>
    </Modal>
  );
}
