import request from 'supertest';
import { app } from '../src/app';
import { useTestDb } from './helpers/db';
import { createEvent, createUser, daysFromNow, loginAs } from './helpers/factories';

useTestDb();

let auth: string;

beforeEach(async () => {
  auth = loginAs(await createUser());
  await createEvent({
    name: 'Rock Night',
    venue: 'Main Arena',
    category: 'concert',
    dateTime: daysFromNow(5),
    ticketPrice: 40,
  });
  await createEvent({
    name: 'Tech Summit',
    venue: 'Expo Centre',
    category: 'conference',
    dateTime: daysFromNow(10),
    ticketPrice: 150,
  });
  await createEvent({
    name: 'Cup Final',
    venue: 'City Stadium',
    category: 'sports',
    dateTime: daysFromNow(20),
    ticketPrice: 80,
  });
  await createEvent({
    name: 'Hamlet',
    venue: 'Royal Theatre',
    category: 'theatre',
    dateTime: daysFromNow(30),
    ticketPrice: 60,
  });
  // Past event that matches many filters: must never appear.
  await createEvent({
    name: 'Rock Legends',
    venue: 'Main Arena',
    category: 'concert',
    dateTime: daysFromNow(-2),
    ticketPrice: 40,
  });
});

const search = (query: Record<string, string>) =>
  request(app).get('/api/events/search').query(query).set('Authorization', auth);

const names = (body: Array<{ name: string }>) => body.map((e) => e.name);

describe('GET /api/events/search', () => {
  it('allows searching without a token', async () => {
    const res = await request(app).get('/api/events/search');
    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(['Rock Night', 'Tech Summit', 'Cup Final', 'Hamlet']);
  });

  it('returns all upcoming events, soonest first, when no filters are given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(['Rock Night', 'Tech Summit', 'Cup Final', 'Hamlet']);
  });

  describe('each filter alone', () => {
    it.each<[string, Record<string, string>, string[]]>([
      ['name (case-insensitive, partial)', { name: 'rOCk' }, ['Rock Night']],
      ['venue (case-insensitive, partial)', { venue: 'arena' }, ['Rock Night']],
      ['category', { category: 'sports' }, ['Cup Final']],
      ['from', { from: daysFromNow(15).toISOString() }, ['Cup Final', 'Hamlet']],
      ['to', { to: daysFromNow(12).toISOString() }, ['Rock Night', 'Tech Summit']],
      ['minPrice (inclusive)', { minPrice: '80' }, ['Tech Summit', 'Cup Final']],
      ['maxPrice (inclusive)', { maxPrice: '60' }, ['Rock Night', 'Hamlet']],
    ])('filters by %s', async (_label, query, expected) => {
      const res = await search(query);

      expect(res.status).toBe(200);
      expect(names(res.body)).toEqual(expected);
    });
  });

  it('combines filters with AND', async () => {
    const res = await search({
      venue: 'a',
      minPrice: '50',
      maxPrice: '100',
      from: daysFromNow(1).toISOString(),
      to: daysFromNow(25).toISOString(),
    });

    expect(res.status).toBe(200);
    expect(names(res.body)).toEqual(['Cup Final']);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ category: 'concert', minPrice: '100' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('treats date-only "to" as the whole day, and date-only "from" as its start', async () => {
    const day = daysFromNow(10).toISOString().slice(0, 10);

    const res = await search({ from: day, to: day });

    expect(names(res.body)).toEqual(['Tech Summit']);
  });

  it('ignores empty filter values', async () => {
    const res = await search({ name: '', category: '', minPrice: '' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  describe('regex escaping', () => {
    beforeEach(async () => {
      await createEvent({ name: 'Jazz (Live) + Friends', dateTime: daysFromNow(3) });
    });

    it('matches regex metacharacters literally', async () => {
      const res = await search({ name: '(live) +' });

      expect(names(res.body)).toEqual(['Jazz (Live) + Friends']);
    });

    it.each(['.*', '^R', '[a-z]'])('does not treat %s as a pattern', async (name) => {
      const res = await search({ name });

      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe('validation', () => {
    it.each<[string, Record<string, string>]>([
      ['an unknown category', { category: 'opera' }],
      ['an invalid from date', { from: 'not-a-date' }],
      ['an impossible to date', { to: '2027-13-45' }],
      ['a non-numeric minPrice', { minPrice: 'abc' }],
      ['a negative maxPrice', { maxPrice: '-5' }],
      ['a price in exponent form', { maxPrice: '1e3' }],
      ['minPrice greater than maxPrice', { minPrice: '100', maxPrice: '50' }],
      ['from after to', { from: daysFromNow(20).toISOString(), to: daysFromNow(10).toISOString() }],
    ])('returns 400 for %s', async (_label, query) => {
      const res = await search(query);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 400 when a filter is repeated (array value)', async () => {
      const res = await request(app)
        .get('/api/events/search?name=rock&name=jazz')
        .set('Authorization', auth);

      expect(res.status).toBe(400);
    });

    it('accepts equal minPrice and maxPrice', async () => {
      const res = await search({ minPrice: '60', maxPrice: '60' });

      expect(names(res.body)).toEqual(['Hamlet']);
    });
  });
});
