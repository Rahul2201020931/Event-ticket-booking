import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { eventsApi } from '../api/events';
import { queryKeys } from '../api/queryKeys';
import type { EventItem } from '../api/types';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import { Filters } from '../components/Filters';
import { EventCardSkeleton } from '../components/Skeletons';
import { Button, EmptyState, PageHeader } from '../components/ui';
import { useBookTickets } from '../hooks/useBookingMutations';
import { useEventFilters } from '../hooks/useEventFilters';

const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4';

export function EventsPage() {
  const filterState = useEventFilters();
  const { filters, activeCount, clearFilters } = filterState;
  const events = useQuery({
    queryKey: queryKeys.events(filters),
    queryFn: () => eventsApi.list(filters),
    placeholderData: (previous) => previous, // keep cards on screen while filters change
  });

  const [selected, setSelected] = useState<EventItem | null>(null);
  const book = useBookTickets();

  return (
    <>
      <PageHeader title="Upcoming events" subtitle="Find something worth leaving the house for." />
      <Filters {...filterState} />

      {events.isPending ? (
        <div className={GRID} aria-busy="true" aria-label="Loading events">
          {Array.from({ length: 8 }, (_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : events.isError ? (
        <EmptyState
          title="We couldn't load events"
          description="Check your connection and try again."
          action={<Button onClick={() => events.refetch()}>Try again</Button>}
        />
      ) : events.data.length === 0 ? (
        activeCount > 0 ? (
          <EmptyState
            title="No events match these filters"
            description="Try a wider date range or a different category."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState title="No upcoming events yet" description="Check back soon." />
        )
      ) : (
        <>
          <p className="mb-4 text-sm text-ink-500" aria-live="polite">
            {events.data.length} event{events.data.length === 1 ? '' : 's'}
            {events.isFetching && ' · updating…'}
          </p>
          <div className={GRID}>
            {events.data.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        </>
      )}

      {selected && (
        <BookingModal
          event={selected}
          isSubmitting={book.isPending}
          onClose={() => setSelected(null)}
          onConfirm={(tickets) =>
            book.mutate({ eventId: selected.id, tickets }, { onSuccess: () => setSelected(null) })
          }
        />
      )}
    </>
  );
}
