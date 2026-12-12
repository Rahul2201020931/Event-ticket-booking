import request from 'supertest';
import { app } from '../src/app';
import { Booking } from '../src/models/Booking';
import { Event } from '../src/models/Event';
import { useTestDb } from './helpers/db';
import { createEvent, createUser, daysFromNow, loginAs } from './helpers/factories';

useTestDb();

let userAuth: string;
let userId: string;
let adminAuth: string;

beforeEach(async () => {
  const user = await createUser();
  userId = user.id;
  userAuth = loginAs(user);
  adminAuth = loginAs(await createUser({ role: 'admin' }));
});

const UNKNOWN_ID = '6650f0f0f0f0f0f0f0f0f0f0';

const book = (eventId: string, body: unknown, auth = userAuth) =>
  request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', auth)
    .send(body as object);

const seatsOf = async (eventId: string) => (await Event.findById(eventId))!.seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets: 201, seats go down, booking stores the price snapshot', async () => {
    const event = await createEvent({ seatsAvailable: 10, ticketPrice: 49.99 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      user: userId,
      tickets: 3,
      unitPrice: 49.99,
      totalPrice: 149.97,
      status: 'confirmed',
      bookedAt: expect.any(String),
    });
    expect(res.body.event).toMatchObject({ id: event.id, name: event.name });
    expect(res.body.cancelledAt).toBeUndefined();
    expect(await seatsOf(event.id)).toBe(7);
    expect(await Booking.countDocuments()).toBe(1);
  });

  it('allows booking exactly the remaining seats', async () => {
    const event = await createEvent({ seatsAvailable: 2 });

    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  describe('rejects invalid ticket counts with 400 and leaves seats unchanged', () => {
    it.each<[string, unknown]>([
      ['0', { tickets: 0 }],
      ['-1', { tickets: -1 }],
      ['2.5', { tickets: 2.5 }],
      ['the string "2"', { tickets: '2' }],
      ['null', { tickets: null }],
      ['a missing field', {}],
      ['no body at all', undefined],
    ])('tickets = %s', async (_label, body) => {
      const event = await createEvent({ seatsAvailable: 10 });

      const res = await book(event.id, body);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(await seatsOf(event.id)).toBe(10);
      expect(await Booking.countDocuments()).toBe(0);
    });
  });

  it('returns 400 NOT_ENOUGH_SEATS for more tickets than available, seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 3 });

    const res = await book(event.id, { tickets: 4 });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      code: 'NOT_ENOUGH_SEATS',
      message: 'Only 3 seat(s) left for this event',
    });
    expect(await seatsOf(event.id)).toBe(3);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('returns 400 NOT_ENOUGH_SEATS for a sold-out event', async () => {
    const event = await createEvent({ seatsAvailable: 0 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
  });

  it('returns 400 EVENT_STARTED for a past event, seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 10, dateTime: daysFromNow(-1) });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsOf(event.id)).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('reports EVENT_STARTED before seat shortage for a past, sold-out event', async () => {
    const event = await createEvent({ seatsAvailable: 0, dateTime: daysFromNow(-1) });

    const res = await book(event.id, { tickets: 1 });

    expect(res.body.error.code).toBe('EVENT_STARTED');
  });

  it.each([
    ['an unknown id', UNKNOWN_ID],
    ['a malformed id', 'not-an-id'],
  ])('returns 404 for %s', async (_label, id) => {
    const res = await book(id, { tickets: 1 });

    expect(res.status).toBe(404);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it('requires a token', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
    expect(await seatsOf(event.id)).toBe(event.seatsAvailable);
  });
});

describe('price snapshot', () => {
  it('a later price change does not change an existing booking', async () => {
    const event = await createEvent({ ticketPrice: 20 });
    const booked = await book(event.id, { tickets: 2 });

    await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth)
      .send({ ticketPrice: 99 });

    const stored = await Booking.findById(booked.body.id);
    expect(stored).toMatchObject({ unitPrice: 20, totalPrice: 40 });
    const mine = await request(app).get('/api/bookings/me').set('Authorization', userAuth);
    expect(mine.body[0]).toMatchObject({ unitPrice: 20, totalPrice: 40 });
    expect(mine.body[0].event.ticketPrice).toBe(99);
  });
});

describe('concurrency', () => {
  it('two parallel requests for the last seats: one succeeds, one fails, no oversell', async () => {
    const event = await createEvent({ seatsAvailable: 2 });
    const otherAuth = loginAs(await createUser());

    const results = await Promise.all([
      book(event.id, { tickets: 2 }, userAuth),
      book(event.id, { tickets: 2 }, otherAuth),
    ]);

    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 400]);
    expect(results.find((r) => r.status === 400)!.body.error.code).toBe('NOT_ENOUGH_SEATS');
    expect(await seatsOf(event.id)).toBe(0);
    expect(await Booking.countDocuments()).toBe(1);
  });

  it('many parallel single-ticket requests never sell more than the seats available', async () => {
    const event = await createEvent({ seatsAvailable: 5 });

    const results = await Promise.all(
      Array.from({ length: 12 }, () => book(event.id, { tickets: 1 })),
    );

    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 400)).toHaveLength(7);
    expect(await seatsOf(event.id)).toBe(0);
    expect(await Booking.countDocuments()).toBe(5);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: string, body: unknown, auth = adminAuth) =>
    request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', auth)
      .send(body as object);

  it('adds seats and returns 200 with the updated event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, seatsAvailable: 60 });
    expect(await seatsOf(event.id)).toBe(60);
  });

  it('can reopen a sold-out event for booking', async () => {
    const event = await createEvent({ seatsAvailable: 0 });

    await addSeats(event.id, { seats: 1 });
    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(201);
  });

  it.each<[string, unknown]>([
    ['0', { seats: 0 }],
    ['-5', { seats: -5 }],
    ['2.5', { seats: 2.5 }],
    ['the string "5"', { seats: '5' }],
    ['a missing field', {}],
  ])('returns 400 for seats = %s, seats unchanged', async (_label, body) => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, body);

    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 403 for a normal user, seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 5 }, userAuth);

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await addSeats(UNKNOWN_ID, { seats: 5 });

    expect(res.status).toBe(404);
  });
});
