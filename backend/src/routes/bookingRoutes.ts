import { Router } from 'express';
import * as bookingController from '../controllers/bookingController';
import { requireAuth } from '../middleware/auth';

export const bookingRoutes = Router();

bookingRoutes.use(requireAuth);

bookingRoutes.get('/me', bookingController.listMine);
bookingRoutes.post('/:id/cancel', bookingController.cancel);
