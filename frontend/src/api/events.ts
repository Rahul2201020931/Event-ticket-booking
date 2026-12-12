import type { Booking, EventFilters, EventInput, EventItem } from './types';
import { api } from './client';

const hasFilters = (filters: EventFilters) => Object.values(filters).some(Boolean);

export const eventsApi = {
  /** Uses /events/search only when a filter is set; both return upcoming events, soonest first. */
  list: (filters: EventFilters = {}) =>
    hasFilters(filters)
      ? api.get<EventItem[]>('/events/search', { params: filters }).then((r) => r.data)
      : api.get<EventItem[]>('/events').then((r) => r.data),
  create: (body: EventInput) => api.post<EventItem>('/events', body).then((r) => r.data),
  update: (id: string, body: Partial<EventInput>) =>
    api.put<EventItem>(`/events/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete(`/events/${id}`).then(() => undefined),
  addSeats: (id: string, seats: number) =>
    api.post<EventItem>(`/events/${id}/add-seats`, { seats }).then((r) => r.data),
  book: (id: string, tickets: number) =>
    api.post<Booking>(`/events/${id}/book`, { tickets }).then((r) => r.data),
};
