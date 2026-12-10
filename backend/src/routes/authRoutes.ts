import { Router } from 'express';
import { authService } from '../services/authService.js';
import { loginSchema, registerSchema } from '../validation/authSchemas.js';
import { validate } from '../validation/validate.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const result = await authService.register(validate(registerSchema, req.body));
  res.status(201).json(result);
});

authRouter.post('/login', async (req, res) => {
  const result = await authService.login(validate(loginSchema, req.body));
  res.json(result);
});
