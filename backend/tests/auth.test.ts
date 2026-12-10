import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

function register(body: Record<string, unknown> = validUser) {
  return request(app).post('/api/auth/register').send(body);
}

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token with the public profile', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha Rao', email: 'asha@example.com', role: 'user' });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('stores a hash, never the plain password', async () => {
    await register();
    const stored = await mongoose.connection.collection('users').findOne({ email: 'asha@example.com' });

    expect(stored).not.toBeNull();
    expect(stored!.passwordHash).toEqual(expect.any(String));
    expect(stored!.passwordHash).not.toBe(validUser.password);
    expect(stored).not.toHaveProperty('password');
  });

  it('normalises the email to lower case', async () => {
    const res = await register({ ...validUser, email: '  ASHA@Example.COM ' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('always registers ordinary users, even if a role is supplied', async () => {
    const res = await register({ ...validUser, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a second account with the same email', async () => {
    await register();
    const res = await register({ ...validUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['missing name', { email: 'a@b.com', password: 'secret123' }],
    ['invalid email', { name: 'A', email: 'not-an-email', password: 'secret123' }],
    ['short password', { name: 'A', email: 'a@b.com', password: '123' }],
  ])('rejects a request with %s', async (_label, body) => {
    const res = await register(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for valid credentials', async () => {
    await register();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'Asha@example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: 'asha@example.com', role: 'user' });
  });

  it('rejects a wrong password with a generic message', async () => {
    await register();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid email or password/i);
  });

  it('rejects an unknown email with the same generic message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'secret123' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid email or password/i);
  });

  it('rejects a request without a password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'asha@example.com' });

    expect(res.status).toBe(400);
  });
});
