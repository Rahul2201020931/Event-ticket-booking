import { Booking, type BookingAttrs } from '../../src/models/Booking';
import { Event, type EventAttrs } from '../../src/models/Event';
import bcrypt from 'bcrypt';
import { User, type UserRole } from '../../src/models/User';
import { signToken } from '../../src/services/tokenService';

export const DEFAULT_PASSWORD = 'Password123';

let counter = 0;

export async function createUser(
  overrides: Partial<{ name: string; email: string; password: string; role: UserRole }> = {},
) {
  counter += 1;
  const { password = DEFAULT_PASSWORD, ...rest } = overrides;
  return User.create({
    name: `User ${counter}`,
    email: `user${counter}@example.com`,
    role: 'user',
    ...rest,
    password: await bcrypt.hash(password, 4),
  });
}

/** Returns an Authorization header value for the given user. */
export function loginAs(user: { id: string; role: UserRole }): string {
  return `Bearer ${signToken({ sub: user.id, role: user.role })}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** A date `days` from now (negative for the past). */
export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS);

export function eventInput(overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    eventCode: `CON-2027-${String(counter).padStart(3, '0')}`,
    name: `Event ${counter}`,
    venue: 'Main Arena',
    category: 'concert',
    dateTime: daysFromNow(30).toISOString(),
    ticketPrice: 50,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Inserts an event directly (skips API validation, so past dates are allowed for test setup). */
export async function createEvent(overrides: Partial<EventAttrs> = {}) {
  const { dateTime, ...rest } = eventInput();
  // Capacity defaults to the seats given, so a fresh event starts full.
  const totalSeats = overrides.totalSeats ?? overrides.seatsAvailable ?? rest.seatsAvailable;
  return new Event({ ...rest, dateTime: new Date(dateTime), totalSeats, ...overrides }).save();
}

export async function createBooking(
  overrides: Partial<BookingAttrs> & Pick<BookingAttrs, 'user' | 'event'>,
) {
  const tickets = overrides.tickets ?? 1;
  const unitPrice = overrides.unitPrice ?? 50;
  return new Booking({ tickets, unitPrice, totalPrice: unitPrice * tickets, ...overrides }).save();
}
