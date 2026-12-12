import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { TextField } from '../components/FormField';
import { Button } from '../components/ui';
import { useAuth } from '../context/useAuth';
import { toast } from '../lib/toast';
import { fieldErrors, registerFormSchema, type FieldErrors } from '../lib/validation';
import { AuthLayout } from './AuthLayout';

type Field = 'name' | 'email' | 'password' | 'confirmPassword';
const EMPTY = { name: '', email: '', password: '', confirmPassword: '' };

interface RegisterLocationState {
  from?: { pathname: string; search?: string };
  bookEventId?: string;
  bookEventName?: string;
}

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as RegisterLocationState | null) ?? null;
  const fromPath = state?.from ? `${state.from.pathname}${state.from.search ?? ''}` : '/';

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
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

  const validate = (next: typeof values) => {
    const parsed = registerFormSchema.safeParse(next);
    return parsed.success ? {} : fieldErrors<Field>(parsed.error);
  };

  // Inline validation: a field shows its error once the user has left it (or submitted).
  const update = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    setErrors(validate(next));
  };
  const visibleError = (field: Field) => (touched[field] ? errors[field] : undefined);
  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = registerFormSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setTouched({ name: true, email: true, password: true, confirmPassword: true });
      return;
    }
    setSubmitting(true);
    try {
      await register(parsed.data.name, parsed.data.email, parsed.data.password);
      toast.success(`Welcome, ${parsed.data.name}!`);
      navigate(fromPath, {
        replace: true,
        state: state?.bookEventId ? { bookEventId: state.bookEventId } : undefined,
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      {state?.bookEventName && (
        <p className="mb-5 rounded-xl border border-[#b6a38c]/50 bg-[#f5f0e8] px-4 py-3 text-sm text-[#3e3e3e]">
          Create an account to book tickets for <strong>{state.bookEventName}</strong>.
        </p>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <TextField
          label="Full name"
          autoComplete="name"
          value={values.name}
          error={visibleError('name')}
          onChange={(e) => update('name', e.target.value)}
          onBlur={() => blur('name')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={visibleError('email')}
          onChange={(e) => update('email', e.target.value)}
          onBlur={() => blur('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={visibleError('password')}
          hint="At least 8 characters."
          onChange={(e) => update('password', e.target.value)}
          onBlur={() => blur('password')}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={visibleError('confirmPassword')}
          onChange={(e) => update('confirmPassword', e.target.value)}
          onBlur={() => blur('confirmPassword')}
        />
        <Button type="submit" className="w-full" isLoading={submitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link
          to="/login"
          state={state ?? undefined}
          className="font-semibold text-ember-700 hover:underline dark:text-ember-400"
        >
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
