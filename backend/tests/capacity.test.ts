import request from 'supertest';
import { app } from '../src/app';
import { Event } from '../src/models/Event';
import { useTestDb } from './helpers/db';
import { createEvent, createUser, eventInput, loginAs } from './helpers/factories';

// totalSeats (capacity) lets the UI show a true "seats left" percentage.
// Invariant: 0 <= seatsAvailable <= totalSeats.

useTestDb();

let adminAuth: string;

beforeEach(async () => {
  adminAuth = loginAs(await createUser({ role: 'admin' }));
});

const createViaApi = (body: object) =>
  request(app).post('/api/events').set('Authorization', adminAuth).send(body);

const updateViaApi = (id: string, body: object) =>
  request(app).put(`/api/events/${id}`).set('Authorization', adminAuth).send(body);

describe('totalSeats on create', () => {
  it('defaults to seatsAvailable', async () => {
    const res = await createViaApi(eventInput({ seatsAvailable: 120 }));

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ seatsAvailable: 120, totalSeats: 120 });
  });

  it('accepts an explicit capacity above the seats available', async () => {
    const res = await createViaApi(eventInput({ seatsAvailable: 0, totalSeats: 300 }));

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ seatsAvailable: 0, totalSeats: 300 });
  });

  it.each<[string, Record<string, unknown>]>([
    ['below seatsAvailable', { seatsAvailable: 50, totalSeats: 40 }],
    ['negative', { totalSeats: -1 }],
    ['fractional', { totalSeats: 10.5 }],
  ])('returns 400 when totalSeats is %s', async (_label, override) => {
    const res = await createViaApi(eventInput(override));

    expect(res.status).toBe(400);
    expect(await Event.countDocuments()).toBe(0);
  });
});

describe('totalSeats on update', () => {
  it('allows raising capacity', async () => {
    const event = await createEvent({ seatsAvailable: 10, totalSeats: 10 });

    const res = await updateViaApi(event.id, { totalSeats: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ seatsAvailable: 10, totalSeats: 50 });
  });

  it('returns 400 SEATS_EXCEED_CAPACITY when capacity would drop below seats available', async () => {
    const event = await createEvent({ seatsAvailable: 30, totalSeats: 40 });

    const res = await updateViaApi(event.id, { totalSeats: 20 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SEATS_EXCEED_CAPACITY');
    expect((await Event.findById(event.id))!.totalSeats).toBe(40);
  });

  it('returns 400 SEATS_EXCEED_CAPACITY when seats available would exceed capacity', async () => {
    const event = await createEvent({ seatsAvailable: 30, totalSeats: 40 });

    const res = await updateViaApi(event.id, { seatsAvailable: 41 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('SEATS_EXCEED_CAPACITY');
    expect((await Event.findById(event.id))!.seatsAvailable).toBe(30);
  });

  it('returns 400 when both are sent and seatsAvailable > totalSeats', async () => {
    const event = await createEvent();

    const res = await updateViaApi(event.id, { seatsAvailable: 10, totalSeats: 5 });

    expect(res.status).toBe(400);
  });

  it('still returns 404 for an unknown event when changing seats', async () => {
    const res = await updateViaApi('6650f0f0f0f0f0f0f0f0f0f0', { totalSeats: 5 });

    expect(res.status).toBe(404);
  });
});

describe('totalSeats with bookings and add seats', () => {
  it('booking and cancelling change seatsAvailable but never totalSeats', async () => {
    const userAuth = loginAs(await createUser());
    const event = await createEvent({ seatsAvailable: 10, totalSeats: 10 });

    const booked = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', userAuth)
      .send({ tickets: 4 });
    expect((await Event.findById(event.id))!.toObject()).toMatchObject({
      seatsAvailable: 6,
      totalSeats: 10,
    });

    await request(app)
      .post(`/api/bookings/${booked.body.id}/cancel`)
      .set('Authorization', userAuth);
    expect((await Event.findById(event.id))!.toObject()).toMatchObject({
      seatsAvailable: 10,
      totalSeats: 10,
    });
  });

  it('add-seats raises both seatsAvailable and totalSeats', async () => {
    const event = await createEvent({ seatsAvailable: 0, totalSeats: 100 });

    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', adminAuth)
      .send({ seats: 25 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ seatsAvailable: 25, totalSeats: 125 });
  });
});
