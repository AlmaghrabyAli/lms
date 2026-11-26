import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage, normalizeError } from '../../api/errors.js';
import { AuthLayout } from '../../components/layout/AuthLayout.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PATHS } from '../../routes/paths.js';
import { roleHome } from '../../routes/roleHome.js';

const INTENT_OPTIONS = [
  { label: 'Learn', value: false },
  { label: 'Teach', value: true },
];

export function RegisterPage() {
  useDocumentTitle('Sign up');

  const { isAuthenticated, role, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headingRef = useRef(null);
  const [formError, setFormError] = useState(null);
  const [registerAsInstructor, setRegisterAsInstructor] = useState(false);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onBlur',
    defaultValues: { fullName: '', email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to={roleHome(role)} replace />;
  }

  async function onSubmit(values) {
    setFormError(null);
    try {
      const auth = await registerAccount({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        registerAsInstructor,
      });
      const from = location.state?.from;
      const target =
        typeof from === 'string' && from !== PATHS.login && from !== PATHS.register
          ? from
          : roleHome(auth.user.role);
      navigate(target, { replace: true });
    } catch (err) {
      const normalized = normalizeError(err);
      if (normalized.status === 409) {
        setError('email', {
          type: 'server',
          message: 'This email is already registered.',
        });
        setFormError('This email is already registered.');
        setFocus('email');
        return;
      }
      const leftover = applyServerErrors(err, setError, ['fullName', 'email', 'password']);
      if (leftover) {
        setFormError(leftover);
      } else if (Object.keys(normalized.fieldErrors).length === 0) {
        setFormError(getErrorMessage(err));
      }
    }
  }

  function onInvalid(fieldErrors) {
    const firstKey = Object.keys(fieldErrors)[0];
    if (firstKey) setFocus(firstKey);
  }

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-[28px] leading-[36px] md:text-h1 font-bold text-ink focus:outline-none"
          >
            Create your account
          </h1>
          <p className="text-small text-muted mt-1">
            Start learning or teaching on Darsly in minutes.
          </p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-small font-semibold text-ink">I want to</span>
          <SegmentedControl
            ariaLabel="Account role"
            fullWidth
            options={INTENT_OPTIONS}
            value={registerAsInstructor}
            onChange={setRegisterAsInstructor}
          />
        </div>

        {formError && <InlineAlert variant="danger">{formError}</InlineAlert>}

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-4">
          <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Alex Rivera"
              error={Boolean(errors.fullName)}
              {...register('fullName', {
                required: 'Full name is required.',
                minLength: {
                  value: VALIDATION_LIMITS.FULL_NAME_MIN,
                  message: `Full name must be between ${VALIDATION_LIMITS.FULL_NAME_MIN} and ${VALIDATION_LIMITS.FULL_NAME_MAX} characters.`,
                },
                maxLength: {
                  value: VALIDATION_LIMITS.FULL_NAME_MAX,
                  message: `Full name must be between ${VALIDATION_LIMITS.FULL_NAME_MIN} and ${VALIDATION_LIMITS.FULL_NAME_MAX} characters.`,
                },
              })}
            />
          </FormField>

          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={Boolean(errors.email)}
              {...register('email', {
                required: 'Email is required.',
                maxLength: {
                  value: VALIDATION_LIMITS.EMAIL_MAX,
                  message: `Email must be ${VALIDATION_LIMITS.EMAIL_MAX} characters or fewer.`,
                },
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
              })}
            />
          </FormField>

          <FormField
            id="password"
            label="Password"
            helper={`At least ${VALIDATION_LIMITS.PASSWORD_MIN} characters.`}
            error={errors.password?.message}
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              error={Boolean(errors.password)}
              {...register('password', {
                required: 'Password is required.',
                minLength: {
                  value: VALIDATION_LIMITS.PASSWORD_MIN,
                  message: `Password must be at least ${VALIDATION_LIMITS.PASSWORD_MIN} characters.`,
                },
                maxLength: {
                  value: VALIDATION_LIMITS.PASSWORD_MAX,
                  message: `Password must be ${VALIDATION_LIMITS.PASSWORD_MAX} characters or fewer.`,
                },
              })}
            />
          </FormField>

          <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="text-small text-muted text-center">
          Already have an account?{' '}
          <Link
            to={PATHS.login}
            state={location.state}
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
