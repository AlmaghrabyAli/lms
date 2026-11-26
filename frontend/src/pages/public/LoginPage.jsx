import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { applyServerErrors, getErrorMessage, normalizeError } from '../../api/errors.js';
import { AuthLayout } from '../../components/layout/AuthLayout.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { FormField } from '../../components/ui/FormField.jsx';
import { InlineAlert } from '../../components/ui/InlineAlert.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { VALIDATION_LIMITS } from '../../constants/limits.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PATHS } from '../../routes/paths.js';
import { roleHome } from '../../routes/roleHome.js';

export function LoginPage() {
  useDocumentTitle('Log in');

  const { isAuthenticated, role, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headingRef = useRef(null);
  const [formError, setFormError] = useState(null);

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
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to={roleHome(role)} replace />;
  }

  async function onSubmit(values) {
    setFormError(null);
    try {
      const auth = await login(values.email.trim(), values.password);
      const from = location.state?.from;
      const target =
        typeof from === 'string' && from !== PATHS.login && from !== PATHS.register
          ? from
          : roleHome(auth.user.role);
      navigate(target, { replace: true });
    } catch (err) {
      const normalized = normalizeError(err);
      if (normalized.status === 401) {
        setFormError('Invalid email or password.');
        return;
      }
      if (normalized.status === 403) {
        setFormError('This account has been deactivated.');
        return;
      }
      const leftover = applyServerErrors(err, setError, ['email', 'password']);
      setFormError(leftover || getErrorMessage(err));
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
            Welcome back
          </h1>
          <p className="text-small text-muted mt-1">
            Log in to your Darsly account to continue learning.
          </p>
        </div>

        {formError && <InlineAlert variant="danger">{formError}</InlineAlert>}

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-4">
          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={Boolean(errors.email)}
              {...register('email', {
                required: 'Email is required.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
              })}
            />
          </FormField>

          <FormField id="password" label="Password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={Boolean(errors.password)}
              {...register('password', {
                required: 'Password is required.',
                maxLength: {
                  value: VALIDATION_LIMITS.PASSWORD_MAX,
                  message: `Password must be ${VALIDATION_LIMITS.PASSWORD_MAX} characters or fewer.`,
                },
              })}
            />
          </FormField>

          <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
            Log in
          </Button>
        </form>

        <p className="text-small text-muted text-center">
          Don&apos;t have an account?{' '}
          <Link
            to={PATHS.register}
            state={location.state}
            className="font-semibold text-primary hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
