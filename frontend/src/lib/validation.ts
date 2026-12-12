import { z } from 'zod';
import { CATEGORIES } from '../api/types';

// Mirrors the backend zod schemas so forms reject exactly what the API would.

const email = z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email'));

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const registerFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
    email,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const wholeNumber = (label: string, min: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must be a whole number`)
    .transform(Number)
    .refine((n) => n >= min, `${label} must be at least ${min}`);

/** Form values are strings (inputs); the output is the API payload. */
export const eventFormSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9-]{3,30}$/, '3–30 letters, digits or hyphens, e.g. CON-2027-001'),
    name: z.string().trim().min(1, 'Name is required').max(200),
    venue: z.string().trim().min(1, 'Venue is required').max(200),
    category: z.enum(CATEGORIES, 'Pick a category'),
    dateTime: z
      .string()
      .min(1, 'Date and time are required')
      .transform((local) => new Date(local))
      .refine((d) => !Number.isNaN(d.getTime()), 'Enter a valid date and time')
      .refine((d) => d.getTime() > Date.now(), 'Date must be in the future')
      .transform((d) => d.toISOString()),
    ticketPrice: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, 'Price must be ≥ 0 with up to 2 decimals')
      .transform(Number),
    seatsAvailable: wholeNumber('Seats available', 0),
    totalSeats: z
      .string()
      .trim()
      .transform((v) => (v === '' ? undefined : v))
      .pipe(wholeNumber('Capacity', 0).optional()),
  })
  .refine((v) => v.totalSeats === undefined || v.seatsAvailable <= v.totalSeats, {
    message: 'Capacity cannot be less than seats available',
    path: ['totalSeats'],
  });

export const addSeatsFormSchema = z.object({ seats: wholeNumber('Seats', 1) });

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

/** First error message per field, for inline display. */
export function fieldErrors<T extends string>(error: z.ZodError): FieldErrors<T> {
  const out: FieldErrors<T> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '') as T;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
