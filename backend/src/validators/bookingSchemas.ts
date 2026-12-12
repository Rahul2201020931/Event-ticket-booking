import { z } from 'zod';

// z.number() is strict: "2", null and a missing field are all rejected (no coercion).
export const bookTicketsSchema = z.object({
  tickets: z.number().int('tickets must be a whole number').min(1, 'tickets must be at least 1'),
});

export const addSeatsSchema = z.object({
  seats: z.number().int('seats must be a whole number').min(1, 'seats must be at least 1'),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
