import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { errorHandler } from '../src/middleware/errorHandler';
import { requireAdmin, requireAuth } from '../src/middleware/auth';
import { User } from '../src/models/User';
import { useTestDb } from './helpers/db';
import { createUser, loginAs } from './helpers/factories';

useTestDb();

// Throwaway app with one user-only and one admin-only route, so the middleware
// can be tested before any real protected routes exist.
const app = express();
app.get('/user-only', requireAuth, (req, res) => res.json({ id: req.user!.id }));
app.get('/admin-only', requireAuth, requireAdmin, (_req, res) => res.json({ ok: true }));
app.use(errorHandler);

describe('requireAuth', () => {
  it('lets a request with a valid token through and attaches the user', async () => {
    const user = await createUser();

    const res = await request(app).get('/user-only').set('Authorization', loginAs(user));

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(user.id);
  });

  it.each([
    ['no Authorization header', undefined],
    ['a non-Bearer scheme', 'Basic abc123'],
    ['an empty Bearer token', 'Bearer '],
    ['a garbage token', 'Bearer not.a.jwt'],
    [
      'a token signed with another secret',
      `Bearer ${jwt.sign({ sub: 'x', role: 'user' }, 'other')}`,
    ],
  ])('returns 401 for %s', async (_label, header) => {
    const req = request(app).get('/user-only');
    if (header) req.set('Authorization', header);

    const res = await req;

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 for an expired token', async () => {
    const user = await createUser();
    const expired = jwt.sign({ sub: user.id, role: 'user' }, process.env.JWT_SECRET!, {
      expiresIn: -10,
    });

    const res = await request(app).get('/user-only').set('Authorization', `Bearer ${expired}`);

    expect(res.status).toBe(401);
  });

  it('returns 401 when the user in the token no longer exists', async () => {
    const user = await createUser();
    const header = loginAs(user);
    await User.deleteOne({ _id: user._id });

    const res = await request(app).get('/user-only').set('Authorization', header);

    expect(res.status).toBe(401);
  });
});

describe('requireAdmin', () => {
  it('allows an admin', async () => {
    const admin = await createUser({ role: 'admin' });

    const res = await request(app).get('/admin-only').set('Authorization', loginAs(admin));

    expect(res.status).toBe(200);
  });

  it('returns 403 FORBIDDEN for a normal user', async () => {
    const user = await createUser();

    const res = await request(app).get('/admin-only').set('Authorization', loginAs(user));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('trusts the role in the database, not the role claimed in the token', async () => {
    const user = await createUser({ role: 'user' });
    // Token claims admin, but the database says user.
    const forged = loginAs({ id: user.id, role: 'admin' });

    const res = await request(app).get('/admin-only').set('Authorization', forged);

    expect(res.status).toBe(403);
  });

  it('returns 401 (not 403) when there is no token at all', async () => {
    const res = await request(app).get('/admin-only');

    expect(res.status).toBe(401);
  });
});
