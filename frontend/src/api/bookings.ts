import type { Booking } from './types';
import { api } from './client';

export const bookingsApi = {
  mine: () => api.get<Booking[]>('/bookings/me').then((r) => r.data),
  cancel: (id: string) => api.post<Booking>(`/bookings/${id}/cancel`).then((r) => r.data),
};
