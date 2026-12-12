import type { Booking } from '../api/types';
import { daysFromNow, makeEvent } from '../test/utils';
import { bookAvailability, canCancel, seatLevel } from './eventRules';

describe('seatLevel (seats-left bar colour)', () => {
  it.each([
    [100, 100, 'plenty'],
    [20, 100, 'plenty'], // exactly 20% is not "below 20%"
    [19, 100, 'low'],
    [1, 100, 'low'],
    [0, 100, 'none'],
    [0, 0, 'none'],
  ] as const)('%i of %i seats → %s', (seatsAvailable, totalSeats, expected) => {
    expect(seatLevel({ seatsAvailable, totalSeats })).toBe(expected);
  });
});

describe('bookAvailability', () => {
  it('is bookable for an upcoming event with seats', () => {
    expect(bookAvailability(makeEvent())).toEqual({ canBook: true, label: 'Book tickets' });
  });

  it('treats an event starting right now as started', () => {
    const now = Date.now();
    const event = makeEvent({ dateTime: new Date(now).toISOString() });
    expect(bookAvailability(event, now).label).toBe('Event started');
  });
});

describe('canCancel', () => {
  const booking = (overrides: Partial<Booking>): Booking => ({
    id: 'b1',
    user: 'u1',
    event: makeEvent(),
    tickets: 1,
    unitPrice: 10,
    totalPrice: 10,
    status: 'confirmed',
    bookedAt: daysFromNow(-1),
    ...overrides,
  });

  it('only for confirmed bookings of upcoming, existing events', () => {
    expect(canCancel(booking({}))).toBe(true);
    expect(canCancel(booking({ status: 'cancelled' }))).toBe(false);
    expect(canCancel(booking({ event: null }))).toBe(false);
    expect(canCancel(booking({ event: makeEvent({ dateTime: daysFromNow(-1) }) }))).toBe(false);
  });
});
