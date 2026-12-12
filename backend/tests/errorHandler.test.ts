import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import { z } from 'zod';
import { errorHandler } from '../src/middleware/errorHandler';
import { AppError } from '../src/utils/AppError';

// Builds a throwaway app whose only route throws the given error,
// so each error type can be checked in isolation.
const appThrowing = (err: unknown) => {
  const app = express();
  app.get('/boom', () => {
    throw err;
  });
  app.use(errorHandler);
  return app;
};

describe('errorHandler', () => {
  it('maps AppError to its status, code and message', async () => {
    const res = await request(appThrowing(AppError.conflict('DUPLICATE_EMAIL', 'Email taken'))).get(
      '/boom',
    );

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: { code: 'DUPLICATE_EMAIL', message: 'Email taken' } });
  });

  it('maps a ZodError to 400 VALIDATION_ERROR', async () => {
    const result = z.object({ tickets: z.number() }).safeParse({ tickets: 'x' });
    const res = await request(appThrowing(result.error)).get('/boom');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toMatch(/tickets/);
  });

  it('maps a Mongoose CastError (malformed ObjectId) to 404', async () => {
    const castError = new mongoose.Error.CastError('ObjectId', 'not-an-id', '_id');
    const res = await request(appThrowing(castError)).get('/boom');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('maps malformed JSON bodies to 400', async () => {
    const app = express();
    app.use(express.json());
    app.post('/echo', (req, res) => res.json(req.body));
    app.use(errorHandler);

    const res = await request(app)
      .post('/echo')
      .set('Content-Type', 'application/json')
      .send('{"bad json');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('hides details of unexpected errors behind a 500', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await request(appThrowing(new Error('db password is hunter2'))).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
  });
});
