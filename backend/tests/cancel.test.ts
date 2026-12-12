import request from 'supertest';
import { app } from '../src/app';
import { Booking } from '../src/models/Booking';
import { Event } from '../src/models/Event';
import { useTestDb } from './helpers/db';
import { createBooking, createEvent, createUser, daysFromNow, loginAs } from './helpers/factories';

useTestDb();

const UNKNOWN_ID = '6650f0f0f0f0f0f0f0f0f0f0';

const seatsOf = async (eventId: string) => (await Event.findById(eventId))!.seatsAvailable;

describe('GET /api/bookings/me', () => {
  it('returns only the caller’s bookings, newest first, with event details', async () => {
    const me = await createUser();
    const someoneElse = await createUser();
    const event = await createEvent({ name: 'Rock Night' });
    const older = await createBooking({
      user: me._id,
      event: event._id,
      bookedAt: daysFromNow(-2),
    });
    const newer = await createBooking({
      user: me._id,
      event: event._id,
      bookedAt: daysFromNow(-1),
    });
    await createBooking({ user: someoneElse._id, event: event._id });

    const res = await request(app).get('/api/bookings/me').set('Authorization', loginAs(me));

    expect(res.status).toBe(200);
    expect(res.body.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(res.body[0].event).toMatchObject({
      id: event.id,
      name: 'Rock Night',
      venue: event.venue,
    });
  });

  it('returns an empty list for a user with no bookings', async () => {
    const res = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', loginAs(await createUser()));

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('requires a token', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (bookingId: string, auth: string) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', auth);

  it('lets the owner cancel: 200, status cancelled, cancelledAt set, seats returned', async () => {
    const owner = await createUser();
    const event = await createEvent({ seatsAvailable: 8 });
    const booking = await createBooking({ user: owner._id, event: event._id, tickets: 2 });

    const res = await cancel(booking.id, loginAs(owner));

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: booking.id,
      status: 'cancelled',
      cancelledAt: expect.any(String),
      tickets: 2,
    });
    expect(res.body.event).toMatchObject({ id: event.id, seatsAvailable: 10 });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 403 when another user tries to cancel, nothing changes', async () => {
    const owner = await createUser();
    const event = await createEvent({ seatsAvailable: 8 });
    const booking = await createBooking({ user: owner._id, event: event._id, tickets: 2 });

    const res = await cancel(booking.id, loginAs(await createUser()));

    expect(res.status).toBe(403);
    expect((await Booking.findById(booking.id))!.status).toBe('confirmed');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('does not let an admin cancel someone else’s booking', async () => {
    const owner = await createUser();
    const event = await createEvent();
    const booking = await createBooking({ user: owner._id, event: event._id });

    const res = await cancel(booking.id, loginAs(await createUser({ role: 'admin' })));

    expect(res.status).toBe(403);
  });

  it('returns 409 ALREADY_CANCELLED on a second cancel, seats returned only once', async () => {
    const owner = await createUser();
    const event = await createEvent({ seatsAvailable: 8 });
    const booking = await createBooking({ user: owner._id, event: event._id, tickets: 2 });

    await cancel(booking.id, loginAs(owner));
    const second = await cancel(booking.id, loginAs(owner));

    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('ALREADY_CANCELLED');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 400 EVENT_STARTED when the event has started, nothing changes', async () => {
    const owner = await createUser();
    const event = await createEvent({ seatsAvailable: 8, dateTime: daysFromNow(-1) });
    const booking = await createBooking({ user: owner._id, event: event._id, tickets: 2 });

    const res = await cancel(booking.id, loginAs(owner));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect((await Booking.findById(booking.id))!.status).toBe('confirmed');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it.each([
    ['an unknown id', UNKNOWN_ID],
    ['a malformed id', 'not-an-id'],
  ])('returns 404 for %s', async (_label, id) => {
    const res = await cancel(id, loginAs(await createUser()));

    expect(res.status).toBe(404);
  });

  it('two parallel cancels of the same booking: one succeeds, seats returned once', async () => {
    const owner = await createUser();
    const event = await createEvent({ seatsAvailable: 8 });
    const booking = await createBooking({ user: owner._id, event: event._id, tickets: 2 });
    const auth = loginAs(owner);

    const results = await Promise.all([cancel(booking.id, auth), cancel(booking.id, auth)]);

    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seatsOf(event.id)).toBe(10);
  });
});
