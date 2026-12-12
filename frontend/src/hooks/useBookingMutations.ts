import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsApi } from '../api/bookings';
import { eventsApi } from '../api/events';
import { queryKeys } from '../api/queryKeys';
import { toast } from '../lib/toast';

/** After booking or cancelling, refetch events and bookings so seat counts update at once. */
function useRefreshAfter() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.allEvents }),
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings }),
    ]);
}

export function useBookTickets() {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      eventsApi.book(eventId, tickets),
    onSuccess: (booking) => {
      toast.success(`Booked ${booking.tickets} ticket(s) for ${booking.event?.name}.`);
      return refresh();
    },
    // Seats may have changed under us (e.g. sold out): refresh on failure too.
    onError: () => refresh(),
  });
}

export function useCancelBooking() {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: (bookingId: string) => bookingsApi.cancel(bookingId),
    onSuccess: () => {
      toast.success('Booking cancelled. Your seats have been released.');
      return refresh();
    },
  });
}
