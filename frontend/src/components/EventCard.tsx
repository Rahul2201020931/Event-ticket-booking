import type { EventItem } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { bookAvailability } from '../lib/eventRules';
import { dayMonth, formatTicketPrice } from '../lib/format';
import { CategoryBadge } from './CategoryBadge';
import { SeatsBar } from './SeatsBar';
import { Button } from './ui';
import { cx } from '../lib/cx';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const { day, month, weekday, time } = dayMonth(event.dateTime);
  const availability = bookAvailability(event);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-ink-200/70 transition hover:-translate-y-0.5 hover:shadow-lg">
      {/* Category header: gradient + dotted pattern, with the date as a big ticket-stub block. */}
      <div
        className={cx('relative h-28 bg-gradient-to-br', CATEGORY_STYLES[event.category].header)}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-30 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:14px_14px]"
        />
        <div className="absolute -bottom-7 left-5 flex w-16 flex-col items-center rounded-2xl bg-surface py-2 shadow-md ring-1 ring-ink-200/70">
          <span className="text-xs font-semibold uppercase tracking-wider text-ember-700 dark:text-ember-400">
            {month}
          </span>
          <span className="font-display text-2xl font-bold leading-none text-ink-900">{day}</span>
        </div>
        <CategoryBadge category={event.category} className="absolute right-4 top-4" />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-10">
        <h2 className="font-display text-lg font-semibold leading-snug text-ink-900">
          {event.name}
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          <time dateTime={event.dateTime}>
            {weekday} · {time}
          </time>
        </p>
        <p className="mt-0.5 text-sm text-ink-700">{event.venue}</p>

        <div className="mt-5">
          <SeatsBar event={event} />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-ink-200 pt-4">
          <p>
            <span className="sr-only">Price: </span>
            <span className="font-display text-xl font-bold text-ink-900">
              {formatTicketPrice(event.ticketPrice)}
            </span>
            {event.ticketPrice > 0 && <span className="text-sm text-ink-500"> / ticket</span>}
          </p>
          <Button
            onClick={() => onBook(event)}
            disabled={!availability.canBook}
            aria-label={availability.canBook ? `Book tickets for ${event.name}` : undefined}
          >
            {availability.label}
          </Button>
        </div>
      </div>
    </article>
  );
}
