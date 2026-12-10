import bcrypt from 'bcryptjs';
import { ConflictError, UnauthorizedError } from '../errors/AppError.js';
import { UserModel, toPublicUser, type PublicUser, type UserRole } from '../models/User.js';
import type { LoginInput, RegisterInput } from '../validation/authSchemas.js';
import { signToken } from './tokenService.js';

const BCRYPT_ROUNDS = 10;
const MONGO_DUPLICATE_KEY = 11000;

export interface AuthResult {
  token: string;
  user: PublicUser;
}

/** Registration, login and account creation. */
export const authService = {
  /** Self-service sign-up. Always creates an ordinary user. */
  async register(input: RegisterInput): Promise<AuthResult> {
    const user = await createUser(input, 'user');
    return issueToken(user);
  },

  async login({ email, password }: LoginInput): Promise<AuthResult> {
    const user = await UserModel.findOne({ email });
    // Same message for unknown email and wrong password, so the API does not
    // reveal which emails are registered.
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }
    return issueToken(user);
  },

  /** Creates an admin account if no user with that email exists yet. */
  async ensureAdmin(input: RegisterInput): Promise<void> {
    const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!existing) await createUser(input, 'admin');
  },
};

async function createUser({ name, email, password }: RegisterInput, role: UserRole) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  try {
    return await UserModel.create({ name, email, passwordHash, role });
  } catch (err) {
    if ((err as { code?: number }).code === MONGO_DUPLICATE_KEY) {
      throw new ConflictError('That email is already registered');
    }
    throw err;
  }
}

function issueToken(user: Parameters<typeof toPublicUser>[0]): AuthResult {
  return { token: signToken({ sub: user.id, role: user.role }), user: toPublicUser(user) };
}
