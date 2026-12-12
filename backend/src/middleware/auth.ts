import type { RequestHandler } from 'express';
import { User, type UserDocument } from '../models/User';
import { verifyToken } from '../services/tokenService';
import { AppError } from '../utils/AppError';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by requireAuth: the current user, freshly loaded from the database. */
      user?: UserDocument;
    }
  }
}

function readBearerToken(header: string | undefined): string | null {
  const match = header?.match(/^Bearer (\S+)$/);
  return match ? match[1] : null;
}

/**
 * Verifies the JWT and loads the user from the database. Loading the user
 * (rather than trusting the token alone) means deleted users are locked out
 * and role changes take effect immediately.
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token = readBearerToken(req.headers.authorization);
  if (!token) throw AppError.unauthorized();

  let userId: string;
  try {
    userId = verifyToken(token).sub;
  } catch {
    throw AppError.unauthorized('Invalid or expired token');
  }

  const user = await User.findById(userId).catch(() => null);
  if (!user) throw AppError.unauthorized('Invalid or expired token');

  req.user = user;
  next();
};

/** Must run after requireAuth. Checks the role stored in the database, not the token claim. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw AppError.forbidden('Admin access required');
  next();
};
