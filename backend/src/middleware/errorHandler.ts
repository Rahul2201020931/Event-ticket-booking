import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

/** Converts any thrown error into the single API error shape: { error: { code, message } }. */
function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError) {
    const message = err.issues
      .map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message))
      .join('; ');
    return AppError.badRequest('VALIDATION_ERROR', message);
  }

  // A malformed ObjectId can never match a document, so it is reported as 404 (per spec).
  if (err instanceof mongoose.Error.CastError) {
    return AppError.notFound();
  }

  // Thrown by express.json() when the request body is not valid JSON.
  if (err instanceof SyntaxError && 'body' in err) {
    return AppError.badRequest('INVALID_JSON', 'Request body is not valid JSON');
  }

  return new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');
}

// Express recognises error middleware by its 4 parameters, so `_next` must stay.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appError = toAppError(err);
  if (appError.status === 500) console.error(err);
  res.status(appError.status).json({ error: { code: appError.code, message: appError.message } });
};

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};
