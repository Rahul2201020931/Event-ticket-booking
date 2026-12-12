import bcrypt from 'bcrypt';
import { env } from '../config/env';
import { Event } from '../models/Event';
import { User } from '../models/User';
import { registerSchema } from '../validators/authSchemas';
import { SAMPLE_EVENTS, type SampleEvent } from './sampleEvents';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SeedOptions {
  admin: { email: string; password: string };
  now?: Date;
}

export interface SeedResult {
  adminEmail: string;
  eventsCreated: number;
  eventsTotal: number;
}

/** Turns a relative sample into the stored Event shape. */
function toEventDoc(sample: SampleEvent, now: Date) {
  const dateTime = new Date(now.getTime() + sample.daysFromNow * DAY_MS);
  dateTime.setUTCHours(sample.hourUtc, 0, 0, 0);
  const { eventCode, name, venue, category, ticketPrice, seatsAvailable, totalSeats } = sample;
  return { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, totalSeats };
}

/**
 * Creates (or promotes) the admin account. Admins exist only through this seed:
 * the register endpoint always creates normal users. The password is reset to the
 * configured one so the README credentials always work after seeding.
 */
async function seedAdmin(credentials: SeedOptions['admin']): Promise<string> {
  const { email, password } = registerSchema
    .pick({ email: true, password: true })
    .parse(credentials);
  const hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  await User.updateOne(
    { email },
    { $set: { role: 'admin', password: hash }, $setOnInsert: { name: 'Admin' } },
    { upsert: true },
  );
  return email;
}

/**
 * Inserts sample events that do not exist yet (matched by eventCode). Existing events are
 * left untouched ($setOnInsert), so re-running never resets seats changed by real bookings.
 */
async function seedEvents(now: Date): Promise<number> {
  const result = await Event.bulkWrite(
    SAMPLE_EVENTS.map((sample) => ({
      updateOne: {
        filter: { eventCode: sample.eventCode },
        update: { $setOnInsert: toEventDoc(sample, now) },
        upsert: true,
      },
    })),
  );
  return result.upsertedCount;
}

/** Idempotent: safe to run any number of times. */
export async function seedDatabase({ admin, now = new Date() }: SeedOptions): Promise<SeedResult> {
  const adminEmail = await seedAdmin(admin);
  const eventsCreated = await seedEvents(now);
  return { adminEmail, eventsCreated, eventsTotal: SAMPLE_EVENTS.length };
}
