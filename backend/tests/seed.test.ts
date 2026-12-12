import request from 'supertest';
import { app } from '../src/app';
import { Event, EVENT_CATEGORIES } from '../src/models/Event';
import { User } from '../src/models/User';
import { seedDatabase } from '../src/seed/seedDatabase';
import { useTestDb } from './helpers/db';
import { createUser } from './helpers/factories';

useTestDb();

const admin = { email: 'admin@example.com', password: 'Admin@12345' };

describe('seedDatabase', () => {
  it('creates an admin who can log in and gets the admin role', async () => {
    await seedDatabase({ admin });

    const res = await request(app).post('/api/auth/login').send(admin);

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
  });

  it('creates about 12 events covering every category', async () => {
    await seedDatabase({ admin });

    const events = await Event.find();
    expect(events.length).toBeGreaterThanOrEqual(12);
    expect(new Set(events.map((e) => e.category))).toEqual(new Set(EVENT_CATEGORIES));
    expect(new Set(events.map((e) => e.eventCode)).size).toBe(events.length);
  });

  it('includes exactly one past event and at least one upcoming sold-out event', async () => {
    const now = new Date();
    await seedDatabase({ admin, now });

    const events = await Event.find();
    expect(events.filter((e) => e.dateTime <= now)).toHaveLength(1);
    expect(events.some((e) => e.seatsAvailable === 0 && e.dateTime > now)).toBe(true);
  });

  it('is idempotent: running twice creates no duplicates', async () => {
    await seedDatabase({ admin });
    const eventCount = await Event.countDocuments();

    await seedDatabase({ admin });

    expect(await Event.countDocuments()).toBe(eventCount);
    expect(await User.countDocuments({ email: admin.email })).toBe(1);
  });

  it('does not overwrite live data such as seats on re-run', async () => {
    await seedDatabase({ admin });
    const event = await Event.findOne({ seatsAvailable: { $gt: 0 } });
    await Event.updateOne({ _id: event!._id }, { seatsAvailable: 1 });

    await seedDatabase({ admin });

    expect((await Event.findById(event!._id))!.seatsAvailable).toBe(1);
  });

  it('promotes an existing account with the admin email and resets its password', async () => {
    await createUser({ email: admin.email, password: 'OldPassword1' });

    await seedDatabase({ admin });

    const res = await request(app).post('/api/auth/login').send(admin);
    expect(res.body.user.role).toBe('admin');
  });

  it('rejects weak or invalid admin credentials', async () => {
    await expect(
      seedDatabase({ admin: { email: 'admin@example.com', password: 'short' } }),
    ).rejects.toThrow(/password/i);
    await expect(
      seedDatabase({ admin: { email: 'nope', password: 'Admin@12345' } }),
    ).rejects.toThrow(/email/i);
    expect(await User.countDocuments()).toBe(0);
  });
});

describe('seeded capacity', () => {
  it('gives every event a capacity at least as large as its seats available', async () => {
    await seedDatabase({ admin });

    const events = await Event.find();
    expect(events.every((e) => e.totalSeats >= e.seatsAvailable && e.totalSeats > 0)).toBe(true);
  });
});
