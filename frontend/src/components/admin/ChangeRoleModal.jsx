import { useState } from 'react';
import { getErrorMessage } from '../../api/errors.js';
import { ROLES } from '../../constants/roles.js';
import { cn } from '../../utils/cn.js';
import { Avatar } from '../ui/Avatar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { InlineAlert } from '../ui/InlineAlert.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Radio } from '../ui/Radio.jsx';

const ROLE_OPTIONS = [
  {
    value: ROLES.STUDENT,
    label: ROLES.STUDENT,
    description: 'Can browse published courses, enroll, take quizzes, and submit assignments.',
    badgeVariant: 'primary',
  },
  {
    value: ROLES.INSTRUCTOR,
    label: ROLES.INSTRUCTOR,
    description: 'Can create and publish courses, quizzes, and assignments, and grade work.',
    badgeVariant: 'violet',
  },
  {
    value: ROLES.ADMIN,
    label: ROLES.ADMIN,
    description:
      'Can inspect platform statistics, change user roles or status, and unpublish courses.',
    badgeVariant: 'admin',
  },
];

export function ChangeRoleModal({ isOpen, onClose, user, onSubmit, loading = false }) {
  if (!isOpen || !user) return null;

  return (
    <ChangeRoleModalInner
      key={`${user.id}-${user.role}`}
      onClose={onClose}
      user={user}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

function ChangeRoleModalInner({ onClose, user, onSubmit, loading }) {
  const [selectedRole, setSelectedRole] = useState(user.role || ROLES.STUDENT);
  const [serverError, setServerError] = useState(null);

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setServerError(null);
    try {
      await onSubmit(selectedRole);
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Change user role"
      size={440}
      busy={loading}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="change-role-form"
            loading={loading}
            disabled={selectedRole === user.role}
          >
            Save role
          </Button>
        </>
      }
    >
      <form id="change-role-form" onSubmit={handleFormSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-control bg-surface border border-line">
          <Avatar name={user.fullName} size={40} />
          <div className="min-w-0 flex-1">
            <p className="text-small font-semibold text-ink truncate">{user.fullName}</p>
            <p className="text-caption text-muted truncate">{user.email}</p>
          </div>
          <Badge
            variant={ROLE_OPTIONS.find((r) => r.value === user.role)?.badgeVariant || 'neutral'}
          >
            {user.role}
          </Badge>
        </div>

        {serverError && <InlineAlert variant="danger">{serverError}</InlineAlert>}

        <fieldset className="space-y-2.5">
          <legend className="text-small font-semibold text-ink mb-1">Select new role</legend>
          {ROLE_OPTIONS.map((option) => {
            const checked = selectedRole === option.value;
            const optionId = `target-user-role-${option.value}`;
            return (
              <label
                key={option.value}
                htmlFor={optionId}
                className={cn(
                  'flex items-start gap-3 p-3.5 rounded-control border transition-colors cursor-pointer',
                  checked
                    ? 'bg-primary-tint/60 border-primary'
                    : 'bg-white border-line hover:bg-surface',
                )}
              >
                <Radio
                  id={optionId}
                  name="target-user-role"
                  value={option.value}
                  checked={checked}
                  onChange={() => {
                    setSelectedRole(option.value);
                    setServerError(null);
                  }}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <p className="text-small font-semibold text-ink">{option.label}</p>
                  <p className="text-caption text-muted mt-0.5 leading-4">{option.description}</p>
                </div>
              </label>
            );
          })}
        </fieldset>
      </form>
    </Modal>
  );
}
