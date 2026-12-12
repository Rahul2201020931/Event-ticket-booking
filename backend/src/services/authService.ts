import bcrypt from 'bcrypt';
import { env } from '../config/env';
import { User, type UserDocument } from '../models/User';
import { AppError } from '../utils/AppError';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import type { LoginInput, RegisterInput } from '../validators/authSchemas';
import { signToken } from './tokenService';

export interface AuthResult {
  token: string;
  user: UserDocument;
}

const INVALID_CREDENTIALS = 'Invalid email or password';

// Compared against when the email is unknown, so both failure paths take the
// same time and an attacker cannot tell which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-dummy-password', env.BCRYPT_ROUNDS);

const issueToken = (user: UserDocument) => signToken({ sub: user.id, role: user.role });

export async function register(input: RegisterInput): Promise<AuthResult> {
  const password = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
  try {
    // role is never taken from input: every self-registered account is a normal user.
    const user = await User.create({ ...input, password, role: 'user' });
    return { token: issueToken(user), user };
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw AppError.conflict('DUPLICATE_EMAIL', `Email ${input.email} is already registered`);
    }
    throw err;
  }
}

export async function login({ email, password }: LoginInput): Promise<AuthResult> {
  const user = await User.findOne({ email }).select('+password');
  const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  if (!user || !passwordMatches) {
    throw AppError.unauthorized(INVALID_CREDENTIALS, 'INVALID_CREDENTIALS');
  }
  return { token: issueToken(user), user };
}
