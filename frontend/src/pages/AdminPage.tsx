import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { eventsApi } from '../api/events';
import { queryKeys } from '../api/queryKeys';
import type { EventInput, EventItem } from '../api/types';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormModal } from '../components/EventFormModal';
import { RowSkeleton } from '../components/Skeletons';
import { Button, EmptyState, PageHeader } from '../components/ui';
import { formatDateTime, formatTicketPrice } from '../lib/format';
import { toast } from '../lib/toast';

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | { kind: 'delete'; event: EventItem }
  | null;

export function AdminPage() {
  const queryClient = useQueryClient();
  const events = useQuery({ queryKey: queryKeys.events(), queryFn: () => eventsApi.list() });
  const [dialog, setDialog] = useState<Dialog>(null);

  const done = (message: string) => {
    toast.success(message);
    setDialog(null);
    return queryClient.invalidateQueries({ queryKey: queryKeys.allEvents });
  };

  const save = useMutation({
    mutationFn: ({ id, input }: { id?: string; input: EventInput }) =>
      id ? eventsApi.update(id, input) : eventsApi.create(input),
    onSuccess: (event, { id }) => done(`${event.name} ${id ? 'updated' : 'created'}.`),
  });
  const addSeats = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) => eventsApi.addSeats(id, seats),
    onSuccess: (event) => done(`${event.name} now has ${event.seatsAvailable} seats left.`),
  });
  const remove = useMutation({
    mutationFn: (id: string) => eventsApi.remove(id),
    onSuccess: () => done('Event deleted.'),
  });

  return (
    <>
      <PageHeader
        title="Manage events"
        subtitle="Create, edit and restock upcoming events."
        actions={<Button onClick={() => setDialog({ kind: 'create' })}>+ New event</Button>}
      />

      {events.isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading events">
          {Array.from({ length: 4 }, (_, i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      ) : events.isError ? (
        <EmptyState
          title="We couldn't load events"
          action={<Button onClick={() => events.refetch()}>Try again</Button>}
        />
      ) : events.data.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          description="Create the first one."
          action={<Button onClick={() => setDialog({ kind: 'create' })}>+ New event</Button>}
        />
      ) : (
        <>
          {/* Phones: one card per event. */}
          <ul className="space-y-3 md:hidden">
            {events.data.map((event) => (
              <li
                key={event.id}
                className="rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-ink-200/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink-900">{event.name}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-500">
                      <span className="font-mono">{event.eventCode}</span>
                      <CategoryBadge category={event.category} />
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold">{formatTicketPrice(event.ticketPrice)}</p>
                </div>
                <p className="mt-3 text-sm text-ink-700">{formatDateTime(event.dateTime)}</p>
                <p className="text-sm text-ink-500">
                  {event.venue} · {event.seatsAvailable} / {event.totalSeats} seats
                </p>
                <div className="mt-4 border-t border-ink-100 pt-3">
                  <RowActions event={event} onOpen={setDialog} />
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-3xl md:block bg-surface shadow-sm ring-1 ring-ink-200/70">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Upcoming events</caption>
              <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Event
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    When
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Price
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Seats
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {events.data.map((event) => (
                  <tr key={event.id} className="hover:bg-ink-50/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink-900">{event.name}</p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-ink-500">
                        <span className="font-mono">{event.eventCode}</span>
                        <CategoryBadge category={event.category} />
                      </p>
                    </td>
                    <td className="px-5 py-4 text-ink-700">
                      {formatDateTime(event.dateTime)}
                      <p className="text-xs text-ink-500">{event.venue}</p>
                    </td>
                    <td className="px-5 py-4 font-medium">
                      {formatTicketPrice(event.ticketPrice)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={
                          event.seatsAvailable === 0
                            ? 'font-semibold text-red-700 dark:text-red-400'
                            : ''
                        }
                      >
                        {event.seatsAvailable}
                      </span>
                      <span className="text-ink-500"> / {event.totalSeats}</span>
                    </td>
                    <td className="px-5 py-4">
                      <RowActions event={event} onOpen={setDialog} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <EventFormModal
          event={dialog.kind === 'edit' ? dialog.event : undefined}
          isSubmitting={save.isPending}
          onClose={() => setDialog(null)}
          onSubmit={(input) =>
            save.mutate({ id: dialog.kind === 'edit' ? dialog.event.id : undefined, input })
          }
        />
      )}
      {dialog?.kind === 'seats' && (
        <AddSeatsModal
          event={dialog.event}
          isSubmitting={addSeats.isPending}
          onClose={() => setDialog(null)}
          onSubmit={(seats) => addSeats.mutate({ id: dialog.event.id, seats })}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title={`Delete ${dialog.event.name}?`}
          message="Events with confirmed bookings can't be deleted; ask attendees to cancel first."
          confirmLabel="Delete event"
          isLoading={remove.isPending}
          onClose={() => setDialog(null)}
          onConfirm={() => remove.mutate(dialog.event.id)}
        />
      )}
    </>
  );
}

function RowActions({ event, onOpen }: { event: EventItem; onOpen: (dialog: Dialog) => void }) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => onOpen({ kind: 'edit', event })}
        aria-label={`Edit ${event.name}`}
      >
        Edit
      </Button>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => onOpen({ kind: 'seats', event })}
        aria-label={`Add seats to ${event.name}`}
      >
        Add seats
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
        onClick={() => onOpen({ kind: 'delete', event })}
        aria-label={`Delete ${event.name}`}
      >
        Delete
      </Button>
    </div>
  );
}
