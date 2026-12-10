import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError } from '../errors/AppError.js';
import type { UserRole } from '../models/User.js';

/** Claims carried inside every access token. */
export interface TokenPayload {
  sub: string;
  role: UserRole;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'] });
}

export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (typeof decoded === 'string' || !decoded.sub) throw new Error('Malformed token');
    return { sub: decoded.sub, role: decoded.role as UserRole };
  } catch {
    throw new UnauthorizedError('Your session is invalid or has expired. Please log in again.');
  }
}
