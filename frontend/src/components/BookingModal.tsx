import { useState } from 'react';
import type { EventItem } from '../api/types';
import { formatDateTime, formatPrice } from '../lib/format';
import { Modal } from './Modal';
import { Button } from './ui';

interface BookingModalProps {
  event: EventItem;
  isSubmitting: boolean;
  onConfirm: (tickets: number) => void;
  onClose: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function BookingModal({ event, isSubmitting, onConfirm, onClose }: BookingModalProps) {
  const max = Math.max(event.seatsAvailable, 1);
  const [tickets, setTickets] = useState(1);
  // Raw text lets the user type freely; it is clamped to 1..seatsAvailable on blur.
  const [draft, setDraft] = useState('1');

  const commit = (value: number) => {
    const next = clamp(Number.isFinite(value) ? Math.trunc(value) : 1, 1, max);
    setTickets(next);
    setDraft(String(next));
  };

  const total = event.ticketPrice * tickets;

  return (
    <Modal title="Book tickets" description={event.name} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(tickets);
        }}
      >
        <dl className="mb-6 grid grid-cols-2 gap-4 rounded-2xl bg-ink-50 p-4 text-sm">
          <div>
            <dt className="text-ink-500">When</dt>
            <dd className="font-medium text-ink-900">{formatDateTime(event.dateTime)}</dd>
          </div>
          <div>
            <dt className="text-ink-500">Where</dt>
            <dd className="font-medium text-ink-900">{event.venue}</dd>
          </div>
        </dl>

        <label htmlFor="ticket-count" className="mb-2 block text-sm font-medium text-ink-700">
          Tickets
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Remove a ticket"
            onClick={() => commit(tickets - 1)}
            disabled={tickets <= 1}
            className="grid size-11 place-items-center rounded-xl text-xl font-semibold ring-1 ring-ink-200 hover:bg-ink-50 disabled:opacity-40"
          >
            −
          </button>
          <input
            id="ticket-count"
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => commit(Number(draft))}
            data-autofocus
            className="h-11 w-20 rounded-xl border border-ink-200 text-center font-display text-lg font-semibold focus-visible:outline-2 focus-visible:outline-ember-600"
          />
          <button
            type="button"
            aria-label="Add a ticket"
            onClick={() => commit(tickets + 1)}
            disabled={tickets >= max}
            className="grid size-11 place-items-center rounded-xl text-xl font-semibold ring-1 ring-ink-200 hover:bg-ink-50 disabled:opacity-40"
          >
            +
          </button>
          <span className="text-sm text-ink-500">{event.seatsAvailable} available</span>
        </div>

        <div className="mt-6 flex items-baseline justify-between border-t border-dashed border-ink-200 pt-4">
          <span className="text-ink-500">
            {tickets} × {formatPrice(event.ticketPrice)}
          </span>
          <span
            data-testid="total-price"
            aria-live="polite"
            className="font-display text-2xl font-bold text-ink-900"
          >
            {formatPrice(total)}
          </span>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Confirm booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
