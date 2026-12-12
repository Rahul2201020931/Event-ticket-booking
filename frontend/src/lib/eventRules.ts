import type { Booking, EventItem } from '../api/types';

export const hasStarted = (event: Pick<EventItem, 'dateTime'>, now = Date.now()) =>
  new Date(event.dateTime).getTime() <= now;

export type BookAvailability =
  | { canBook: true; label: 'Book tickets' }
  | { canBook: false; label: 'Sold out' | 'Event started' };

/** UX mirror of the backend rules. "Event started" wins because it can never change. */
export function bookAvailability(event: EventItem, now = Date.now()): BookAvailability {
  if (hasStarted(event, now)) return { canBook: false, label: 'Event started' };
  if (event.seatsAvailable <= 0) return { canBook: false, label: 'Sold out' };
  return { canBook: true, label: 'Book tickets' };
}

export const canCancel = (booking: Booking, now = Date.now()) =>
  booking.status === 'confirmed' && booking.event !== null && !hasStarted(booking.event, now);

export type SeatLevel = 'plenty' | 'low' | 'none';

/** Amber below 20% of capacity, red when sold out. */
export function seatLevel(event: Pick<EventItem, 'seatsAvailable' | 'totalSeats'>): SeatLevel {
  if (event.seatsAvailable <= 0) return 'none';
  const ratio = event.totalSeats > 0 ? event.seatsAvailable / event.totalSeats : 1;
  return ratio < 0.2 ? 'low' : 'plenty';
}
