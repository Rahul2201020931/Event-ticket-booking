import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/bookings';
import { queryKeys } from '../api/queryKeys';
import type { Booking } from '../api/types';
import { BookingCard } from '../components/BookingCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { RowSkeleton } from '../components/Skeletons';
import { Button, EmptyState, PageHeader } from '../components/ui';
import { useCancelBooking } from '../hooks/useBookingMutations';
import { pluralize } from '../lib/format';

export function MyBookingsPage() {
  const bookings = useQuery({ queryKey: queryKeys.myBookings, queryFn: bookingsApi.mine });
  const cancel = useCancelBooking();
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  return (
    <>
      <PageHeader title="My bookings" subtitle="Everything you've booked, newest first." />

      {bookings.isPending ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading bookings">
          {Array.from({ length: 3 }, (_, i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      ) : bookings.isError ? (
        <EmptyState
          title="We couldn't load your bookings"
          action={<Button onClick={() => bookings.refetch()}>Try again</Button>}
        />
      ) : bookings.data.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="When you book tickets they'll show up here."
          action={
            <Link
              to="/"
              className="rounded-xl bg-ember-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ember-700"
            >
              Browse events
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {bookings.data.map((booking) => (
            <li key={booking.id}>
              <BookingCard booking={booking} onCancel={setToCancel} />
            </li>
          ))}
        </ul>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`${pluralize(toCancel.tickets, 'ticket')} for ${toCancel.event?.name} will be released. This can't be undone.`}
          confirmLabel="Yes, cancel booking"
          isLoading={cancel.isPending}
          onClose={() => setToCancel(null)}
          onConfirm={() => cancel.mutate(toCancel.id, { onSuccess: () => setToCancel(null) })}
        />
      )}
    </>
  );
}
