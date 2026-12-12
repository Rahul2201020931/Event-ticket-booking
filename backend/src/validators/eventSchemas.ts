import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

const hasAtMostTwoDecimals = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-9;

const futureDate = z.iso
  .datetime({ offset: true, message: 'dateTime must be an ISO 8601 date-time' })
  .transform((value) => new Date(value))
  .refine((date) => date.getTime() > Date.now(), 'dateTime must be in the future');

const eventFields = {
  eventCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,30}$/, 'eventCode must be 3-30 letters, digits or hyphens'),
  name: z.string().trim().min(1, 'name is required').max(200),
  venue: z.string().trim().min(1, 'venue is required').max(200),
  category: z.enum(EVENT_CATEGORIES),
  dateTime: futureDate,
  ticketPrice: z
    .number()
    .min(0)
    .refine(hasAtMostTwoDecimals, 'ticketPrice can have at most 2 decimal places'),
  seatsAvailable: z.number().int().min(0),
  totalSeats: z.number().int().min(0),
};

const seatsWithinCapacity = (e: { seatsAvailable?: number; totalSeats?: number }) =>
  e.seatsAvailable === undefined || e.totalSeats === undefined || e.seatsAvailable <= e.totalSeats;

const capacityError = {
  message: 'seatsAvailable cannot exceed totalSeats',
  path: ['totalSeats'],
};

// totalSeats is optional on create and defaults to seatsAvailable (a new event starts full).
export const createEventSchema = z
  .object({ ...eventFields, totalSeats: eventFields.totalSeats.optional() })
  .refine(seatsWithinCapacity, capacityError)
  .transform((e) => ({ ...e, totalSeats: e.totalSeats ?? e.seatsAvailable }));

// Partial update. A new dateTime must still be in the future (decision recorded in README).
export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, 'Provide at least one field to update')
  .refine(seatsWithinCapacity, capacityError);

export type CreateEventInput = z.output<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
