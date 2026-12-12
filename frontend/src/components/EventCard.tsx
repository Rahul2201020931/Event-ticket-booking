import type { EventItem } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { CATEGORY_FALLBACK_GRADIENTS, EDITORIAL_ASSETS } from '../lib/editorialAssets';
import { bookAvailability } from '../lib/eventRules';
import { dayMonth, formatTicketPrice } from '../lib/format';
import { CategoryBadge } from './CategoryBadge';
import { EditorialImage } from './EditorialMedia';
import { SeatsBar } from './SeatsBar';
import { Button } from './ui';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
  requireLoginHint?: boolean;
}

export function EventCard({ event, onBook, requireLoginHint = false }: EventCardProps) {
  const { day, month, weekday, time } = dayMonth(event.dateTime);
  const availability = bookAvailability(event);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8dfd4] bg-surface shadow-sm transition-all duration-500 ease-[cubic-bezier(0.19,0.91,0.36,0.99)] hover:-translate-y-1 hover:border-[#b6a38c] hover:shadow-xl dark:border-ink-200">
      {/* Photo / editorial gradient header with floating ticket-stub date badge */}
      <div className="relative h-44 overflow-hidden">
        <EditorialImage
          src={EDITORIAL_ASSETS.categories[event.category]}
          alt={`${event.name} — ${CATEGORY_STYLES[event.category].label}`}
          fallbackGradient={CATEGORY_FALLBACK_GRADIENTS[event.category]}
          className="h-full w-full group-hover:[&_img]:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/50 via-black/15 to-transparent"
        />
        <CategoryBadge category={event.category} className="absolute right-4 top-4 z-20 shadow-sm" />
      </div>

      <div className="relative flex flex-1 flex-col px-6 pb-6 pt-9">
        {/* Date ticket-stub overlapping the photo edge */}
        <div className="absolute -top-7 left-6 z-20 flex w-16 flex-col items-center rounded-xl border border-[#e8dfd4] bg-surface py-2 shadow-md dark:border-ink-200">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b6a38c] dark:text-ember-400">
            {month}
          </span>
          <span className="font-editorial text-2xl font-bold leading-none text-ink-900">{day}</span>
        </div>

        <h2 className="font-editorial text-2xl font-semibold leading-tight text-ink-900">
          {event.name}
        </h2>
        <p className="mt-1.5 text-sm text-ink-500">
          <time dateTime={event.dateTime}>
            {weekday} · {time}
          </time>
        </p>
        <p className="mt-0.5 text-sm font-medium text-[#b6a38c] dark:text-ink-600">{event.venue}</p>

        <div className="mt-5">
          <SeatsBar event={event} />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[#d3c5b4] pt-4 dark:border-ink-200">
          <div>
            <p>
              <span className="sr-only">Price: </span>
              <span className="font-editorial text-2xl font-bold text-ink-900">
                {formatTicketPrice(event.ticketPrice)}
              </span>
              {event.ticketPrice > 0 && <span className="text-sm text-ink-500"> / ticket</span>}
            </p>
            {requireLoginHint && availability.canBook && (
              <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[#b6a38c]">
                Sign in to book
              </p>
            )}
          </div>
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
