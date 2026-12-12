import request from 'supertest';
import { app } from '../src/app';
import { Event } from '../src/models/Event';
import { useTestDb } from './helpers/db';
import {
  createBooking,
  createEvent,
  createUser,
  daysFromNow,
  eventInput,
  loginAs,
} from './helpers/factories';

useTestDb();

let adminAuth: string;
let userAuth: string;

beforeEach(async () => {
  adminAuth = loginAs(await createUser({ role: 'admin' }));
  userAuth = loginAs(await createUser());
});

const UNKNOWN_ID = '6650f0f0f0f0f0f0f0f0f0f0';

describe('access control', () => {
  it('allows browsing GET /api/events without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['POST', '/api/events'],
    ['PUT', `/api/events/${UNKNOWN_ID}`],
    ['DELETE', `/api/events/${UNKNOWN_ID}`],
    ['POST', `/api/events/${UNKNOWN_ID}/book`],
  ])('returns 401 without a token on %s %s', async (method, path) => {
    const res = await request(app)
      [method.toLowerCase() as 'post' | 'put' | 'delete'](path)
      .send(eventInput());
    expect(res.status).toBe(401);
  });

  it.each([
    ['POST', '/api/events'],
    ['PUT', `/api/events/${UNKNOWN_ID}`],
    ['DELETE', `/api/events/${UNKNOWN_ID}`],
  ])('returns 403 for a normal user on %s %s', async (method, path) => {
    const res = await request(app)
      [method.toLowerCase() as 'post' | 'put' | 'delete'](path)
      .set('Authorization', userAuth)
      .send(eventInput());

    expect(res.status).toBe(403);
    expect(await Event.countDocuments()).toBe(0);
  });
});

describe('POST /api/events', () => {
  it('creates an event and returns 201 with it', async () => {
    const input = eventInput({ eventCode: '  con-2026-001 ' });

    const res = await request(app).post('/api/events').set('Authorization', adminAuth).send(input);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      eventCode: 'CON-2026-001',
      name: input.name,
      venue: input.venue,
      category: 'concert',
      dateTime: input.dateTime,
      ticketPrice: 50,
      seatsAvailable: 100,
      totalSeats: 100,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it('returns 409 DUPLICATE_EVENT_CODE when the code exists (any letter case)', async () => {
    await createEvent({ eventCode: 'CON-2026-001' });

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send(eventInput({ eventCode: 'con-2026-001' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'DUPLICATE_EVENT_CODE',
      message: 'Event code CON-2026-001 already exists',
    });
    expect(await Event.countDocuments()).toBe(1);
  });

  it.each(['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'])(
    'returns 400 when %s is missing',
    async (field) => {
      const input: Record<string, unknown> = eventInput();
      delete input[field];

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', adminAuth)
        .send(input);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.message).toContain(field);
    },
  );

  it.each([
    ['a past date', { dateTime: daysFromNow(-1).toISOString() }],
    ['an invalid date', { dateTime: 'next friday' }],
    ['an unknown category', { category: 'opera' }],
    ['a negative price', { ticketPrice: -1 }],
    ['a price with more than 2 decimals', { ticketPrice: 10.005 }],
    ['a price sent as a string', { ticketPrice: '50' }],
    ['negative seats', { seatsAvailable: -5 }],
    ['fractional seats', { seatsAvailable: 2.5 }],
    ['a blank name', { name: '   ' }],
  ])('returns 400 for %s', async (_label, override) => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send(eventInput(override));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await Event.countDocuments()).toBe(0);
  });

  it('accepts a free event with zero seats left', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send(eventInput({ ticketPrice: 0, seatsAvailable: 0 }));

    expect(res.status).toBe(201);
  });
});

describe('GET /api/events', () => {
  it('returns only upcoming events, soonest first', async () => {
    await createEvent({ name: 'Later', dateTime: daysFromNow(10) });
    await createEvent({ name: 'Past', dateTime: daysFromNow(-1) });
    await createEvent({ name: 'Sooner', dateTime: daysFromNow(2) });

    const res = await request(app).get('/api/events').set('Authorization', userAuth);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });

  it('returns an empty list when there are no upcoming events', async () => {
    const res = await request(app).get('/api/events').set('Authorization', userAuth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('PUT /api/events/:id', () => {
  it('applies a partial update and returns 200 with the event', async () => {
    const event = await createEvent({ ticketPrice: 50 });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth)
      .send({ ticketPrice: 75, venue: 'New Hall' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: event.id,
      name: event.name,
      ticketPrice: 75,
      venue: 'New Hall',
    });
  });

  it('allows keeping the event’s own code', async () => {
    const event = await createEvent({ eventCode: 'CON-2026-001' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth)
      .send({ eventCode: 'con-2026-001', name: 'Renamed' });

    expect(res.status).toBe(200);
    expect(res.body.eventCode).toBe('CON-2026-001');
  });

  it('returns 409 when taking another event’s code, and changes nothing', async () => {
    await createEvent({ eventCode: 'CON-2026-001' });
    const event = await createEvent({ eventCode: 'CON-2026-002', name: 'Original' });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth)
      .send({ eventCode: 'CON-2026-001', name: 'Changed' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    const reloaded = await Event.findById(event.id);
    expect(reloaded).toMatchObject({ eventCode: 'CON-2026-002', name: 'Original' });
  });

  it.each([
    ['an unknown id', UNKNOWN_ID],
    ['a malformed id', 'not-an-id'],
  ])('returns 404 for %s', async (_label, id) => {
    const res = await request(app)
      .put(`/api/events/${id}`)
      .set('Authorization', adminAuth)
      .send({ name: 'x' });

    expect(res.status).toBe(404);
  });

  it.each([
    ['an empty body', {}],
    ['a past date', { dateTime: daysFromNow(-1).toISOString() }],
    ['negative seats', { seatsAvailable: -1 }],
  ])('returns 400 for %s', async (_label, body) => {
    const event = await createEvent();

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', adminAuth)
      .send(body);

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/events/:id', () => {
  it('deletes the event and returns 204', async () => {
    const event = await createEvent();

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', adminAuth);

    expect(res.status).toBe(204);
    expect(await Event.findById(event.id)).toBeNull();
  });

  it('returns 409 EVENT_HAS_BOOKINGS when the event has confirmed bookings', async () => {
    const event = await createEvent();
    const user = await createUser();
    await createBooking({ user: user._id, event: event._id, tickets: 2 });

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', adminAuth);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_HAS_BOOKINGS');
    expect(await Event.findById(event.id)).not.toBeNull();
  });

  it('allows deleting an event whose bookings are all cancelled', async () => {
    const event = await createEvent();
    const user = await createUser();
    await createBooking({ user: user._id, event: event._id, status: 'cancelled' });

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', adminAuth);

    expect(res.status).toBe(204);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app)
      .delete(`/api/events/${UNKNOWN_ID}`)
      .set('Authorization', adminAuth);

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('EVENT_NOT_FOUND');
  });
});
