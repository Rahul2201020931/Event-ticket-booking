import type { Request, Response } from 'express';
import * as eventService from '../services/eventService';
import type { SearchQuery } from '../validators/searchSchema';

type IdParams = { id: string };

export async function list(_req: Request, res: Response): Promise<void> {
  res.json(await eventService.listUpcomingEvents());
}

export async function search(_req: Request, res: Response): Promise<void> {
  // Already validated and typed by validateQuery(searchQuerySchema).
  res.json(await eventService.searchEvents(res.locals.query as SearchQuery));
}

export async function create(req: Request, res: Response): Promise<void> {
  res.status(201).json(await eventService.createEvent(req.body));
}

export async function update(req: Request<IdParams>, res: Response): Promise<void> {
  res.json(await eventService.updateEvent(req.params.id, req.body));
}

export async function addSeats(req: Request<IdParams>, res: Response): Promise<void> {
  res.json(await eventService.addSeats(req.params.id, req.body.seats));
}

export async function remove(req: Request<IdParams>, res: Response): Promise<void> {
  await eventService.deleteEvent(req.params.id);
  res.status(204).end();
}
