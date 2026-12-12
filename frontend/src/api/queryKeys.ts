import type { EventFilters } from './types';

export const queryKeys = {
  events: (filters: EventFilters = {}) => ['events', filters] as const,
  allEvents: ['events'] as const,
  myBookings: ['bookings', 'me'] as const,
};
