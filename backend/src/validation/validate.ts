import type { z } from 'zod';
import { ValidationError } from '../errors/AppError.js';

/**
 * Parses untrusted input against a zod schema. On failure throws a
 * ValidationError whose message is the first problem found (readable in a UI)
 * and whose details list every issue by field.
 */
export function validate<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    const first = details[0];
    const message = first.field ? `${first.field}: ${first.message}` : first.message;
    throw new ValidationError(message, details);
  }
  return result.data;
}
