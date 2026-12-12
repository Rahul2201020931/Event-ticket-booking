import mongoose, { type ClientSession, type Types } from 'mongoose';
import { Booking, type BookingDocument } from '../models/Booking';
import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';
import { roundToCents } from '../utils/money';

const eventStarted = () => AppError.badRequest('EVENT_STARTED', 'This event has already started');

/**
 * Called only after the conditional seat decrement matched nothing: works out why,
 * in the most useful order (missing → started → not enough seats).
 */
async function explainBookingFailure(eventId: string, session: ClientSession): Promise<never> {
  const event = await Event.findById(eventId).session(session);
  if (!event) throw AppError.notFound('Event not found', 'EVENT_NOT_FOUND');
  if (event.dateTime.getTime() <= Date.now()) throw eventStarted();
  throw AppError.badRequest(
    'NOT_ENOUGH_SEATS',
    `Only ${event.seatsAvailable} seat(s) left for this event`,
  );
}

/**
 * Books tickets atomically. The seat check and decrement are a single conditional
 * update, so two buyers can never both take the last seats: the second update simply
 * matches nothing. Running it in a transaction with the booking insert means seats are
 * never taken without a booking (or vice versa). Concurrent writers to the same event
 * get a write conflict, and withTransaction retries them against the new seat count.
 */
export async function bookTickets(
  userId: Types.ObjectId,
  eventId: string,
  tickets: number,
): Promise<BookingDocument> {
  const booking = await mongoose.connection.transaction(async (session) => {
    const event = await Event.findOneAndUpdate(
      { _id: eventId, seatsAvailable: { $gte: tickets }, dateTime: { $gt: new Date() } },
      { $inc: { seatsAvailable: -tickets } },
      { session, new: true },
    );
    if (!event) return explainBookingFailure(eventId, session);

    const [created] = await Booking.create(
      [
        {
          user: userId,
          event: event._id,
          tickets,
          unitPrice: event.ticketPrice, // price snapshot: never recomputed later
          totalPrice: roundToCents(event.ticketPrice * tickets),
        },
      ],
      { session },
    );
    return created;
  });
  return booking.populate('event');
}

/**
 * Cancels a booking: only its owner, only before the event starts, only once. Status change
 * and seat return happen in one transaction; parallel cancels of the same booking conflict,
 * and the retry sees "cancelled", so seats are returned exactly once.
 */
export async function cancelBooking(
  userId: Types.ObjectId,
  bookingId: string,
): Promise<BookingDocument> {
  const booking = await mongoose.connection.transaction(async (session) => {
    const found = await Booking.findById(bookingId).session(session);
    if (!found) throw AppError.notFound('Booking not found', 'BOOKING_NOT_FOUND');
    // Ownership is checked first so other users learn nothing about the booking's state.
    if (!found.user.equals(userId)) {
      throw AppError.forbidden('You can only cancel your own bookings');
    }
    if (found.status === 'cancelled') {
      throw AppError.conflict('ALREADY_CANCELLED', 'This booking is already cancelled');
    }

    const event = await Event.findOneAndUpdate(
      { _id: found.event, dateTime: { $gt: new Date() } },
      { $inc: { seatsAvailable: found.tickets } },
      { session },
    );
    if (!event) throw eventStarted();

    found.status = 'cancelled';
    found.cancelledAt = new Date();
    return found.save({ session });
  });
  return booking.populate('event');
}

export function listUserBookings(userId: Types.ObjectId): Promise<BookingDocument[]> {
  return Booking.find({ user: userId }).sort({ bookedAt: -1, _id: -1 }).populate('event');
}
