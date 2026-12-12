import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/** Parses req.body with the schema; replaces it with the clean result or forwards a ZodError (400). */
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };

/**
 * Parses req.query with the schema and stores the clean result in res.locals.query
 * (Express 5 makes req.query read-only); forwards a ZodError (400) on failure.
 */
export const validateQuery =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    res.locals.query = schema.parse(req.query);
    next();
  };
