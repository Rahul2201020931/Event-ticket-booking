import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { eventsApi } from '../api/events';
import { queryKeys } from '../api/queryKeys';
import type { Category, EventItem } from '../api/types';
import { BookingModal } from '../components/BookingModal';
import {
  DualSplitAndFooter,
  ExperiencesSection,
  HeroSection,
  ProcessSection,
  ReviewsSection,
  TheIdeaSection,
  WhatMovesYouSection,
} from '../components/EditorialSections';
import { EventCard } from '../components/EventCard';
import { Filters } from '../components/Filters';
import { LoginToBookModal } from '../components/LoginToBookModal';
import { EventCardSkeleton } from '../components/Skeletons';
import { Button, EmptyState } from '../components/ui';
import { useAuth } from '../context/useAuth';
import { useBookTickets } from '../hooks/useBookingMutations';
import { useEventFilters } from '../hooks/useEventFilters';
import { bookAvailability } from '../lib/eventRules';

const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4';

export function EventsPage() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const filterState = useEventFilters();
  const { filters, activeCount, setFilter, clearFilters } = filterState;
  const events = useQuery({
    queryKey: queryKeys.events(filters),
    queryFn: () => eventsApi.list(filters),
    placeholderData: (previous) => previous, // keep cards on screen while filters change
  });

  const [selected, setSelected] = useState<EventItem | null>(null);
  const [authPromptEvent, setAuthPromptEvent] = useState<EventItem | null>(null);
  const book = useBookTickets();

  // If the visitor just logged in / registered from a booking redirect, open that event's modal.
  const bookEventId = (location.state as { bookEventId?: string } | null)?.bookEventId;
  const redirectedEvent =
    isAuthenticated && bookEventId && events.data
      ? (events.data.find((e) => e.id === bookEventId && bookAvailability(e).canBook) ?? null)
      : null;
  const activeEvent = selected ?? redirectedEvent;

  const closeBookingModal = () => {
    setSelected(null);
    if (bookEventId) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  };

  const scrollToLineup = () => {
    document.getElementById('events-lineup')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCategory = (category: Category) => {
    setFilter('category', category);
    scrollToLineup();
  };

  const handleSeeAll = () => {
    clearFilters();
    scrollToLineup();
  };

  const handleBookClick = (event: EventItem) => {
    if (!isAuthenticated) {
      setAuthPromptEvent(event);
      return;
    }
    setSelected(event);
  };

  return (
    <div className="bg-white text-ink-900 dark:bg-ink-50">
      <HeroSection isAuthenticated={isAuthenticated} onExplore={scrollToLineup} />

      <TheIdeaSection />

      <WhatMovesYouSection onSelectCategory={handleSelectCategory} onSeeAll={handleSeeAll} />

      {/* Live Events Lineup & Filterable Booking Grid */}
      <section
        id="events-lineup"
        className="border-t border-[#b6a38c]/40 bg-white px-4 py-20 sm:px-8 dark:border-ink-200 dark:bg-ink-50"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c]">
                Live Lineup
              </p>
              <h2 className="font-editorial text-5xl font-normal uppercase leading-[0.9] tracking-tight text-[#3e3e3e] sm:text-6xl dark:text-ink-900">
                Upcoming{' '}
                <br />
                events{' '}
                <span className="font-editorial lowercase italic font-normal text-[#b6a38c]">
                  to book
                </span>
              </h2>
            </div>

            <div className="max-w-sm space-y-3">
              <p className="text-sm leading-relaxed text-ink-600">
                Browse the complete calendar, filter by venue, category, or date, and reserve your
                seats with real-time confirmation.
              </p>
              {isAuthenticated ? (
                <p className="inline-flex items-center gap-2 rounded-full border border-[#e8dfd4] bg-[#fbfaf6] px-3.5 py-1.5 text-xs font-medium text-[#3e3e3e] dark:border-ink-200 dark:bg-surface dark:text-ink-700">
                  <span className="size-2 rounded-full bg-emerald-600" aria-hidden="true" />
                  Ready to book as {user?.name}
                </p>
              ) : (
                <p className="inline-flex items-center gap-2 rounded-full border border-[#e8dfd4] bg-[#f5f0e8] px-3.5 py-1.5 text-xs font-medium text-[#3e3e3e]">
                  <span className="size-2 rounded-full bg-[#afc0bc]" aria-hidden="true" />
                  <span>
                    <Link to="/login" className="underline underline-offset-2 hover:text-black">
                      Sign in
                    </Link>{' '}
                    required when booking tickets
                  </span>
                </p>
              )}
            </div>
          </div>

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
              <p className="mb-6 text-sm text-ink-500" aria-live="polite">
                {events.data.length} event{events.data.length === 1 ? '' : 's'}
                {events.isFetching && ' · updating…'}
              </p>
              <div className={GRID}>
                {events.data.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onBook={handleBookClick}
                    requireLoginHint={!isAuthenticated}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <ExperiencesSection onSelectCategory={handleSelectCategory} onExploreAll={handleSeeAll} />

      <ProcessSection />

      <ReviewsSection />

      <DualSplitAndFooter isAuthenticated={isAuthenticated} onScrollToEvents={scrollToLineup} />

      {authPromptEvent && (
        <LoginToBookModal
          event={authPromptEvent}
          onClose={() => setAuthPromptEvent(null)}
          onAuthenticated={(event) => {
            setAuthPromptEvent(null);
            setSelected(event);
          }}
        />
      )}

      {activeEvent && (
        <BookingModal
          event={activeEvent}
          isSubmitting={book.isPending}
          onClose={closeBookingModal}
          onConfirm={(tickets) =>
            book.mutate({ eventId: activeEvent.id, tickets }, { onSuccess: closeBookingModal })
          }
        />
      )}
    </div>
  );
}
