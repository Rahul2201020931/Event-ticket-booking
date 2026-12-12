import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import type { EventItem } from '../api/types';
import { useAuth } from '../context/useAuth';
import { formatDateTime, formatTicketPrice } from '../lib/format';
import { toast } from '../lib/toast';
import { fieldErrors, loginFormSchema, type FieldErrors } from '../lib/validation';
import { TextField } from './FormField';
import { Modal } from './Modal';
import { Button } from './ui';

interface LoginToBookModalProps {
  event: EventItem;
  onClose: () => void;
  onAuthenticated: (event: EventItem) => void;
}

/**
 * Gate shown when a logged-out visitor clicks "Book tickets".
 * Lets them sign in right inside the modal (or jump to /login or /register) and continue booking.
 */
export function LoginToBookModal({ event, onClose, onAuthenticated }: LoginToBookModalProps) {
  const { login } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectState = {
    from: { pathname: location.pathname, search: location.search },
    bookEventId: event.id,
    bookEventName: event.name,
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const parsed = loginFormSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setSubmitting(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      toast.success('Signed in. Choose your tickets below.');
      onAuthenticated(event);
    } catch (err) {
      const message = getErrorMessage(err);
      setServerError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Sign in to book"
      description={`Log in to reserve seats for ${event.name}`}
      onClose={onClose}
    >
      <div className="mb-5 rounded-2xl border border-[#e8dfd4] bg-[#fbfaf6] p-4 text-sm dark:border-ink-200 dark:bg-ink-100">
        <p className="font-editorial text-lg font-semibold text-ink-900">{event.name}</p>
        <p className="mt-0.5 text-ink-500">
          {event.venue} · {formatDateTime(event.dateTime)}
        </p>
        <p className="mt-1 font-semibold text-ink-800">{formatTicketPrice(event.ticketPrice)}</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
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
          data-autofocus
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          error={errors.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
        />
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Keep browsing
          </Button>
          <Button type="submit" isLoading={submitting}>
            Log in &amp; continue
          </Button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink-200/70 pt-4 text-sm text-ink-500">
        <span>
          New here?{' '}
          <Link
            to="/register"
            state={redirectState}
            className="font-semibold text-ink-900 underline underline-offset-4 hover:text-ember-700"
          >
            Create an account
          </Link>
        </span>
        <Link
          to="/login"
          state={redirectState}
          className="text-xs uppercase tracking-wider text-ink-500 hover:text-ink-900"
        >
          Full login page →
        </Link>
      </div>
    </Modal>
  );
}
