import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'));

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email,
  // bcrypt only uses the first 72 bytes, so longer passwords are rejected rather than truncated.
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});
// Unknown keys such as `role` are stripped by zod, so nobody can register as admin.

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
