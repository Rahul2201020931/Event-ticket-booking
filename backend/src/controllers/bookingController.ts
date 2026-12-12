import type { Request, Response } from 'express';
import * as bookingService from '../services/bookingService';

type IdParams = { id: string };

// req.user is guaranteed by requireAuth on every booking route.

export async function book(req: Request<IdParams>, res: Response): Promise<void> {
  const booking = await bookingService.bookTickets(req.user!._id, req.params.id, req.body.tickets);
  res.status(201).json(booking);
}

export async function listMine(req: Request, res: Response): Promise<void> {
  res.json(await bookingService.listUserBookings(req.user!._id));
}

export async function cancel(req: Request<IdParams>, res: Response): Promise<void> {
  res.json(await bookingService.cancelBooking(req.user!._id, req.params.id));
}
