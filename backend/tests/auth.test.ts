import request from 'supertest';
import { app } from '../src/app';
import { User } from '../src/models/User';
import { verifyToken } from '../src/services/tokenService';
import { useTestDb } from './helpers/db';
import { createUser, DEFAULT_PASSWORD } from './helpers/factories';

useTestDb();

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'supersecret' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201 with a token and the user', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'user',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it('never returns the password or its hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(JSON.stringify(res.body)).not.toContain('password');
    expect(JSON.stringify(res.body)).not.toContain('supersecret');
  });

  it('stores a bcrypt hash, not the plain password', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const stored = await User.findOne({ email: validUser.email }).select('+password');
    expect(stored!.password).not.toBe(validUser.password);
    expect(stored!.password).toMatch(/^\$2[aby]\$/);
  });

  it('issues a JWT with { sub: userId, role }', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    const payload = verifyToken(res.body.token);
    expect(payload.sub).toBe(res.body.user.id);
    expect(payload.role).toBe('user');
  });

  it('normalises email to lowercase and trims the name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, name: '  Asha Rao  ', email: 'ASHA@Example.com' });

    expect(res.status).toBe(201);
    expect(res.body.user.name).toBe('Asha Rao');
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('ignores an attempt to register as admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('returns 409 DUPLICATE_EMAIL when the email is taken (case-insensitive)', async () => {
    await createUser({ email: 'asha@example.com' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EMAIL');
  });

  it.each([
    ['an invalid email', { ...validUser, email: 'not-an-email' }],
    ['a password shorter than 8 characters', { ...validUser, password: 'short' }],
    ['a missing name', { email: validUser.email, password: validUser.password }],
    ['a blank name', { ...validUser, name: '   ' }],
    ['a missing body', undefined],
  ])('returns 400 VALIDATION_ERROR for %s', async (_label, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(await User.countDocuments()).toBe(0);
  });
});

describe('POST /api/auth/login', () => {
  it('returns 200 with a token and the user for correct credentials', async () => {
    const user = await createUser({ email: 'asha@example.com' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: DEFAULT_PASSWORD });

    expect(res.status).toBe(200);
    expect(verifyToken(res.body.token).sub).toBe(user.id);
    expect(res.body.user).toMatchObject({ id: user.id, email: 'asha@example.com' });
    expect(JSON.stringify(res.body)).not.toContain('password');
  });

  it('accepts the email in any letter case', async () => {
    await createUser({ email: 'asha@example.com' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'Asha@Example.COM', password: DEFAULT_PASSWORD });

    expect(res.status).toBe(200);
  });

  it('returns the same 401 for a wrong password and an unknown email', async () => {
    await createUser({ email: 'asha@example.com' });

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: DEFAULT_PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error).toEqual({
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid email or password',
    });
  });

  it('returns 400 when email or password is missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'asha@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
