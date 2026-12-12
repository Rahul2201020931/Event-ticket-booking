import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { TextField } from '../components/FormField';
import { Button } from '../components/ui';
import { useAuth } from '../context/useAuth';
import { toast } from '../lib/toast';
import { fieldErrors, loginFormSchema, type FieldErrors } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

interface LoginLocationState {
  from?: { pathname: string; search?: string };
  bookEventId?: string;
  bookEventName?: string;
}

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LoginLocationState | null) ?? null;
  const fromPath = state?.from ? `${state.from.pathname}${state.from.search ?? ''}` : '/';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return (
      <Navigate
        to={fromPath}
        replace
        state={state?.bookEventId ? { bookEventId: state.bookEventId } : undefined}
      />
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const parsed = loginFormSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      navigate(fromPath, {
        replace: true,
        state: state?.bookEventId ? { bookEventId: state.bookEventId } : undefined,
      });
    } catch (err) {
      const message = getErrorMessage(err);
      setServerError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to book and manage your tickets.">
      {state?.bookEventName && (
        <p className="mb-5 rounded-xl border border-[#b6a38c]/50 bg-[#f5f0e8] px-4 py-3 text-sm text-[#3e3e3e]">
          Sign in to continue booking <strong>{state.bookEventName}</strong>.
        </p>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200"
          >
            {serverError}
          </p>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={errors.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
        />
        <Button type="submit" className="w-full" isLoading={submitting}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">
        New here?{' '}
        <Link
          to="/register"
          state={state ?? undefined}
          className="font-semibold text-ember-700 hover:underline dark:text-ember-400"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
