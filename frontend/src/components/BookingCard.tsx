import type { Booking } from '../api/types';
import { canCancel } from '../lib/eventRules';
import { formatDate, formatDateTime, formatPrice, pluralize } from '../lib/format';
import { CategoryBadge } from './CategoryBadge';
import { Button } from './ui';
import { cx } from '../lib/cx';

interface BookingCardProps {
  booking: Booking;
  onCancel: (booking: Booking) => void;
}

const STATUS_STYLES = {
  confirmed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  cancelled: 'bg-ink-100 text-ink-600 ring-ink-200',
};

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const { event } = booking;

  return (
    <article
      className={cx(
        'flex flex-col gap-4 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-ink-200/70 sm:flex-row sm:items-center sm:p-6',
        booking.status === 'cancelled' && 'opacity-80',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className={cx(
              'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset',
              STATUS_STYLES[booking.status],
            )}
          >
            {booking.status}
          </span>
          {event && <CategoryBadge category={event.category} />}
        </div>
        <h2 className="truncate font-display text-lg font-semibold text-ink-900">
          {event?.name ?? 'Event no longer available'}
        </h2>
        {event && (
          <p className="text-sm text-ink-500">
            <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time> · {event.venue}
          </p>
        )}
        <p className="mt-2 text-xs text-ink-500">
          Booked {formatDate(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDate(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-6 sm:justify-end">
        <div className="text-right">
          <p className="text-sm text-ink-500">{pluralize(booking.tickets, 'ticket')}</p>
          <p className="font-display text-xl font-bold text-ink-900">
            {formatPrice(booking.totalPrice)}
          </p>
        </div>
        {canCancel(booking) && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onCancel(booking)}
            aria-label={`Cancel booking for ${event?.name}`}
          >
            Cancel
          </Button>
        )}
      </div>
    </article>
  );
}
