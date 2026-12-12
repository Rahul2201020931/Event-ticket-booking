import { Router } from 'express';
import * as bookingController from '../controllers/bookingController';
import * as eventController from '../controllers/eventController';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { validateBody, validateQuery } from '../middleware/validate';
import { addSeatsSchema, bookTicketsSchema } from '../validators/bookingSchemas';
import { createEventSchema, updateEventSchema } from '../validators/eventSchemas';
import { searchQuerySchema } from '../validators/searchSchema';

export const eventRoutes = Router();

eventRoutes.use(requireAuth);

eventRoutes.get('/', eventController.list);
// /search must be registered before the /:id routes so "search" is never read as an id.
eventRoutes.get('/search', validateQuery(searchQuerySchema), eventController.search);
eventRoutes.post('/', requireAdmin, validateBody(createEventSchema), eventController.create);
eventRoutes.put('/:id', requireAdmin, validateBody(updateEventSchema), eventController.update);
eventRoutes.delete('/:id', requireAdmin, eventController.remove);

eventRoutes.post('/:id/book', validateBody(bookTicketsSchema), bookingController.book);
eventRoutes.post(
  '/:id/add-seats',
  requireAdmin,
  validateBody(addSeatsSchema),
  eventController.addSeats,
);
