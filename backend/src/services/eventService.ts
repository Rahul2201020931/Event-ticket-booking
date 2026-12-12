import mongoose, { type QueryFilter } from 'mongoose';
import { Booking } from '../models/Booking';
import { Event, type EventAttrs, type EventDocument } from '../models/Event';
import { AppError } from '../utils/AppError';
import { escapeRegex } from '../utils/escapeRegex';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import type { CreateEventInput, UpdateEventInput } from '../validators/eventSchemas';
import type { SearchQuery } from '../validators/searchSchema';

const eventNotFound = () => AppError.notFound('Event not found', 'EVENT_NOT_FOUND');

/** Translates a unique-index violation on eventCode into a 409. */
async function withUniqueCode<T>(eventCode: string | undefined, run: () => Promise<T>) {
  try {
    return await run();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw AppError.conflict('DUPLICATE_EVENT_CODE', `Event code ${eventCode} already exists`);
    }
    throw err;
  }
}

export function createEvent(input: CreateEventInput): Promise<EventDocument> {
  return withUniqueCode(input.eventCode, () => Event.create(input));
}

export function listUpcomingEvents(): Promise<EventDocument[]> {
  return searchEvents({});
}

const containsIgnoringCase = (text: string) => ({ $regex: escapeRegex(text), $options: 'i' });

/** Upcoming events matching every given filter (AND), soonest first. */
export function searchEvents(filters: SearchQuery): Promise<EventDocument[]> {
  const { name, venue, category, from, to, minPrice, maxPrice } = filters;
  const query: QueryFilter<EventAttrs> = {
    // Several operators on one field are ANDed: always upcoming, optionally within from/to.
    dateTime: { $gt: new Date(), ...(from && { $gte: from }), ...(to && { $lte: to }) },
  };

  if (name) query.name = containsIgnoringCase(name);
  if (venue) query.venue = containsIgnoringCase(venue);
  if (category) query.category = category;
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.ticketPrice = {
      ...(minPrice !== undefined && { $gte: minPrice }),
      ...(maxPrice !== undefined && { $lte: maxPrice }),
    };
  }

  return Event.find(query).sort({ dateTime: 1 });
}

/**
 * When only one of seatsAvailable/totalSeats changes, the other comes from the database,
 * so the capacity rule is enforced in the update filter itself (atomic, no read-then-write).
 */
function capacityGuard(patch: UpdateEventInput): QueryFilter<EventAttrs> {
  const { seatsAvailable, totalSeats } = patch;
  if (totalSeats !== undefined && seatsAvailable === undefined) {
    return { seatsAvailable: { $lte: totalSeats } };
  }
  if (seatsAvailable !== undefined && totalSeats === undefined) {
    return { totalSeats: { $gte: seatsAvailable } };
  }
  return {}; // both or neither: already checked by the schema
}

export async function updateEvent(id: string, patch: UpdateEventInput): Promise<EventDocument> {
  // The unique index decides conflicts, so keeping an event's own code is naturally allowed.
  const event = await withUniqueCode(patch.eventCode, () =>
    Event.findOneAndUpdate({ _id: id, ...capacityGuard(patch) }, patch, {
      new: true,
      runValidators: true,
    }),
  );
  if (event) return event;

  if (!(await Event.exists({ _id: id }))) throw eventNotFound();
  throw AppError.badRequest('SEATS_EXCEED_CAPACITY', 'seatsAvailable cannot exceed totalSeats');
}

/** Adds seats to an event (admin). Uses $inc so concurrent bookings are never overwritten. */
export async function addSeats(id: string, seats: number): Promise<EventDocument> {
  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seatsAvailable: seats, totalSeats: seats } },
    { new: true },
  );
  if (!event) throw eventNotFound();
  return event;
}

/**
 * Deletes an event unless it has confirmed bookings. The check and the delete run in one
 * transaction: a booking committed concurrently also writes this event document, so one of
 * the two transactions hits a write conflict instead of leaving a booking for a deleted event.
 */
export async function deleteEvent(id: string): Promise<void> {
  await mongoose.connection.transaction(async (session) => {
    const event = await Event.findById(id).session(session);
    if (!event) throw eventNotFound();

    const confirmed = await Booking.countDocuments({
      event: event._id,
      status: 'confirmed',
    }).session(session);
    if (confirmed > 0) {
      throw AppError.conflict(
        'EVENT_HAS_BOOKINGS',
        `Cannot delete this event: it has ${confirmed} confirmed booking(s). Cancel them first.`,
      );
    }
    await event.deleteOne({ session });
  });
}
