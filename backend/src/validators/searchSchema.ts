import { z, type ZodType } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

const END_OF_DAY = 'T23:59:59.999Z';

/** Query-string filters are optional; an empty value (e.g. a cleared input) counts as absent. */
const optionalParam = <T extends ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const text = z.string().trim().max(100);

/** Plain decimal only ("12" or "12.50"): rejects "abc", "-1" and "1e3". */
const price = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, 'must be a non-negative number with up to 2 decimals')
  .transform(Number);

/**
 * Accepts an ISO date ("2027-03-01") or date-time with timezone. A date-only
 * "to" covers that whole day (UTC), so from=to=<day> finds events on that day.
 */
const dateParam = (edge: 'start' | 'end') =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], {
      error: 'must be an ISO date (YYYY-MM-DD) or date-time',
    })
    .transform((value) =>
      value.length === 10
        ? new Date(value + (edge === 'end' ? END_OF_DAY : 'T00:00:00.000Z'))
        : new Date(value),
    );

export const searchQuerySchema = z
  .object({
    name: optionalParam(text),
    venue: optionalParam(text),
    category: optionalParam(z.enum(EVENT_CATEGORIES)),
    from: optionalParam(dateParam('start')),
    to: optionalParam(dateParam('end')),
    minPrice: optionalParam(price),
    maxPrice: optionalParam(price),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: 'from cannot be after to',
    path: ['from'],
  });

export type SearchQuery = z.infer<typeof searchQuerySchema>;
