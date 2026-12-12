import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cx } from '../lib/cx';

const inputClass = (hasError: boolean) =>
  cx(
    'block w-full rounded-xl border bg-surface px-3.5 py-2.5 text-ink-900 placeholder:text-ink-400',
    'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0',
    hasError
      ? 'border-red-600 focus-visible:outline-red-600'
      : 'border-ink-200 focus-visible:outline-ember-600',
  );

interface BaseProps {
  label: string;
  error?: string;
  hint?: ReactNode;
}

function Field({
  label,
  error,
  hint,
  id,
  children,
}: BaseProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function TextField({
  label,
  error,
  hint,
  ...input
}: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <input
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={inputClass(Boolean(error))}
        {...input}
      />
    </Field>
  );
}

export function SelectField({
  label,
  error,
  hint,
  children,
  ...select
}: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} id={id}>
      <select
        id={id}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass(Boolean(error))}
        {...select}
      >
        {children}
      </select>
    </Field>
  );
}
