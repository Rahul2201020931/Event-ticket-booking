import { Router } from 'express';
import * as bookingController from '../controllers/bookingController';
import * as eventController from '../controllers/eventController';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { addSeatsSchema, bookTicketsSchema } from '../validators/bookingSchemas';
import { createEventSchema, updateEventSchema } from '../validators/eventSchemas';
import { searchQuerySchema } from '../validators/searchSchema';

export const eventRoutes = Router();

eventRoutes.get('/', eventController.list);
// /search must be registered before the /:id routes so "search" is never read as an id.
eventRoutes.get('/search', validateQuery(searchQuerySchema), eventController.search);
eventRoutes.post(
  '/',
  requireAuth,
  requireAdmin,
  validateBody(createEventSchema),
  eventController.create,
);
eventRoutes.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(updateEventSchema),
  eventController.update,
);
eventRoutes.delete('/:id', requireAuth, requireAdmin, eventController.remove);

eventRoutes.post('/:id/book', requireAuth, validateBody(bookTicketsSchema), bookingController.book);
eventRoutes.post(
  '/:id/add-seats',
  requireAuth,
  requireAdmin,
  validateBody(addSeatsSchema),
  eventController.addSeats,
);
