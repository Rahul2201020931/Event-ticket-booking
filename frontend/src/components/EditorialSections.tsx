import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '../api/types';
import { cx } from '../lib/cx';
import { CATEGORY_FALLBACK_GRADIENTS, EDITORIAL_ASSETS } from '../lib/editorialAssets';
import { toast } from '../lib/toast';
import { EditorialImage, EditorialVideo } from './EditorialMedia';

interface HeroSectionProps {
  isAuthenticated: boolean;
  onExplore: () => void;
}

/**
 * Hero video sound: on while the hero is on screen, off once it scrolls away.
 * Browsers refuse sound before the visitor's first click, tap or key press, so
 * until then the video plays muted and the sound starts on that interaction.
 */
function useHeroSound() {
  const sectionRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;
    // The top 40% of the viewport is excluded, so the sound stops once the
    // hero's bottom edge scrolls above that line.
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: '-40% 0px 0px 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!blocked) return;
    const unlock = (event: Event) => {
      // The sound button handles its own clicks.
      if (event.target instanceof Node && buttonRef.current?.contains(event.target)) return;
      setBlocked(false);
    };
    const events = ['pointerdown', 'keydown', 'touchstart'] as const;
    events.forEach((name) => window.addEventListener(name, unlock));
    return () => events.forEach((name) => window.removeEventListener(name, unlock));
  }, [blocked]);

  const audible = soundOn && inView && !blocked;
  const toggle = () => {
    if (audible) {
      setSoundOn(false);
    } else {
      setSoundOn(true);
      setBlocked(false);
    }
  };

  return { sectionRef, buttonRef, audible, toggle, onBlocked: () => setBlocked(true) };
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
      {on ? (
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
      ) : (
        <path d="m16 9 6 6M22 9l-6 6" />
      )}
    </svg>
  );
}

export function HeroSection({ isAuthenticated, onExplore }: HeroSectionProps) {
  const { sectionRef, buttonRef, audible, toggle, onBlocked } = useHeroSound();

  return (
    <section
      ref={sectionRef}
      aria-label="Encore featured events introduction"
      className="relative flex min-h-[92svh] items-center overflow-hidden bg-[#2c2c2c] px-4 pt-24 pb-20 text-white sm:px-8"
    >
      <EditorialVideo
        src={EDITORIAL_ASSETS.heroVideo}
        poster={EDITORIAL_ASSETS.heroPoster}
        fill
        muted={!audible}
        onSoundBlocked={onBlocked}
        className="pointer-events-none z-0"
        fallbackClassName="bg-gradient-to-br from-[#2b1f18] via-[#4a2f1e] to-[#1f1f1d]"
      />
      <button
        ref={buttonRef}
        type="button"
        aria-label={audible ? 'Mute hero video' : 'Unmute hero video'}
        onClick={toggle}
        className="absolute right-4 bottom-32 z-30 inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/40 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8"
      >
        <SpeakerIcon on={audible} />
        <span>{audible ? 'Mute' : 'Unmute'}</span>
      </button>
      {/* Subtle warm editorial scrims matching seeitalytravel.com */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-black/25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[#4a2f1e]/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-b from-transparent to-[#ffffff] dark:to-[#111110]"
      />

      <div className="relative z-20 mx-auto w-full max-w-[1440px]">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-[#f5f0e8]/90 sm:text-sm">
            Curated live events, designed around you
          </p>
          <h1 className="font-editorial text-6xl font-normal uppercase leading-[0.88] tracking-tight sm:text-8xl lg:text-[7rem]">
            The moment <br />
            begins{' '}
            <span className="font-editorial inline-block lowercase italic font-normal text-[#e8dfd4]">
              live
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
            Concerts, theatre, conferences, and stadium nights — discover the gatherings worth
            leaving the house for, and reserve your seats in seconds.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button type="button" onClick={onExplore} className="cta-pill text-sm font-medium">
              <span>Explore upcoming events</span>
            </button>
            {!isAuthenticated && (
              <Link
                to="/login"
                className="cta-underline text-sm font-medium tracking-wide text-white hover:text-[#e8dfd4]"
              >
                Sign in to book tickets
              </Link>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onExplore}
        aria-label="Scroll to events"
        className="scroll-cue absolute bottom-12 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/40 bg-black/20 p-3 text-white backdrop-blur-sm transition hover:bg-white/20"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 6L8 11L13 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </section>
  );
}

export function TheIdeaSection() {
  return (
    <section className="relative overflow-hidden bg-white px-4 py-20 text-center sm:px-8 sm:py-28 dark:bg-ink-50">
      {/* Subtle dashed journey path motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-full w-[900px] -translate-x-1/2 opacity-20"
        viewBox="0 0 900 320"
        fill="none"
      >
        <path
          d="M 40 290 C 180 210, 290 260, 440 160 C 590 60, 720 120, 860 30"
          stroke="#3e3e3e"
          strokeWidth="1.4"
          strokeDasharray="6 9"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-2xl">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#b6a38c]">
          The idea
        </p>
        <p className="font-editorial text-2xl font-normal leading-relaxed text-[#3e3e3e] sm:text-3xl dark:text-ink-900">
          Every unforgettable night starts with a feeling, not just a seat number. From intimate
          rooftop jazz to sold-out symphonies and city derbies, browse freely and claim your place
          the moment something moves you.
        </p>
      </div>
    </section>
  );
}

const MOOD_CARDS: Array<{
  category: Category;
  title: string;
  subtitle: string;
  image: string;
  offsetClass: string;
}> = [
  {
    category: 'concert',
    title: 'Sound & Stage',
    subtitle: 'Live acoustics, rooftop jazz, and arena nights under the lights.',
    image: EDITORIAL_ASSETS.moods.concert,
    offsetClass: 'lg:translate-y-8',
  },
  {
    category: 'theatre',
    title: 'Curtain & Craft',
    subtitle: 'Classic drama, intimate playhouses, and opening night applause.',
    image: EDITORIAL_ASSETS.moods.theatre,
    offsetClass: 'lg:-translate-y-6',
  },
  {
    category: 'conference',
    title: 'Ideas & Voices',
    subtitle: "Summits, forums, and rooms full of people building what's next.",
    image: EDITORIAL_ASSETS.moods.conference,
    offsetClass: 'lg:translate-y-0',
  },
];

export function WhatMovesYouSection({
  onSelectCategory,
  onSeeAll,
}: {
  onSelectCategory: (category: Category) => void;
  onSeeAll: () => void;
}) {
  return (
    <section className="relative overflow-hidden bg-white px-4 pb-24 pt-8 sm:px-8 dark:bg-ink-50">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c]">
              What moves you
            </p>
            <h2 className="font-editorial text-5xl font-normal uppercase leading-[0.9] tracking-tight text-[#3e3e3e] sm:text-6xl dark:text-ink-900">
              Find <br />
              your way in
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="mb-5 text-sm leading-relaxed text-[#3e3e3e]/80 dark:text-ink-600">
              You don&apos;t need to know the exact date yet. Start with the atmosphere you&apos;re
              looking for.
            </p>
            <button type="button" onClick={onSeeAll} className="cta-pill text-sm font-medium">
              <span>See all events</span>
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3 lg:gap-12">
          {MOOD_CARDS.map((card) => (
            <button
              key={card.category}
              type="button"
              onClick={() => onSelectCategory(card.category)}
              className={cx(
                'group relative aspect-[360/441] w-full overflow-hidden rounded-md text-left text-white shadow-md transition-transform duration-700 ease-[cubic-bezier(0.19,0.91,0.36,0.99)] hover:-translate-y-2',
                card.offsetClass,
              )}
            >
              <EditorialImage
                src={card.image}
                alt={card.title}
                fallbackGradient={CATEGORY_FALLBACK_GRADIENTS[card.category]}
                className="h-full w-full group-hover:[&_img]:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/25 to-black/15 transition-colors duration-500 group-hover:from-black/80"
              />
              <div className="absolute inset-x-0 bottom-0 z-20 p-7">
                <h3 className="font-editorial text-3xl font-normal uppercase tracking-wide">
                  {card.title}
                </h3>
                <span className="cta-underline mt-2 inline-flex text-xs uppercase tracking-[0.18em] text-[#e8dfd4]">
                  Explore
                </span>
                <p className="mt-4 text-sm leading-relaxed text-white/85">{card.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const EXPERIENCE_ITEMS: Array<{
  category: Category;
  title: string;
  description: string;
  colClass: string;
}> = [
  {
    category: 'concert',
    title: 'CONCERTS',
    description: 'Arena lights, acoustic rooftops, and symphonies under open skies.',
    colClass: 'lg:mt-0',
  },
  {
    category: 'conference',
    title: 'CONFERENCES',
    description: 'Keynotes, workshops, and conversations with people shaping the craft.',
    colClass: 'lg:mt-10',
  },
  {
    category: 'sports',
    title: 'SPORTS',
    description: 'Derby atmospheres, waterfront marathons, and championship finals.',
    colClass: 'lg:mt-20',
  },
  {
    category: 'theatre',
    title: 'THEATRE',
    description: 'Velvet curtains, timeless classics, and intimate playhouse nights.',
    colClass: 'lg:mt-6',
  },
];

export function ExperiencesSection({
  onSelectCategory,
  onExploreAll,
}: {
  onSelectCategory: (category: Category) => void;
  onExploreAll: () => void;
}) {
  const [hovered, setHovered] = useState<Category | null>(null);
  const hasVideo = hovered !== null;

  return (
    <section
      id="experiences"
      className={cx(
        'relative overflow-hidden px-4 py-24 transition-colors duration-700 sm:px-8',
        hasVideo
          ? 'bg-[#1c1a18] text-white'
          : 'bg-white text-[#3e3e3e] dark:bg-ink-50 dark:text-ink-900',
      )}
    >
      {/* Pre-mounted background videos crossfade vividly on card hover */}
      <div
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute inset-0 z-0 transition-opacity duration-700',
          hasVideo ? 'opacity-100' : 'opacity-0',
        )}
      >
        {EXPERIENCE_ITEMS.map((item) => {
          const isCurrent = hovered === item.category;
          return (
            <div
              key={item.category}
              className={cx(
                'absolute inset-0 transition-opacity duration-700',
                isCurrent ? 'opacity-100' : 'opacity-0',
              )}
            >
              <EditorialVideo
                src={EDITORIAL_ASSETS.experiences[item.category].video}
                poster={EDITORIAL_ASSETS.experiences[item.category].image}
                fill
                active={isCurrent}
              />
            </div>
          );
        })}
        <div className="absolute inset-0 z-20 bg-black/35" />
        <div className="absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-white via-white/40 to-transparent dark:from-[#111110] dark:via-[#111110]/40" />
        <div className="absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-[#2c2c2c] via-[#2c2c2c]/40 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-xl text-center">
          <p
            className={cx(
              'mb-3 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-500',
              hasVideo ? 'text-[#e8dfd4]' : 'text-[#b6a38c]',
            )}
          >
            Experiences
          </p>
          <p
            className={cx(
              'font-editorial text-xl italic transition-colors duration-500',
              hasVideo ? 'text-white/90' : 'text-[#3e3e3e] dark:text-ink-700',
            )}
          >
            The stories you
          </p>
          <h2 className="mt-1 font-editorial text-6xl font-normal uppercase leading-[0.88] tracking-tight sm:text-7xl">
            TELL FIRST
          </h2>
          <div className="mt-6">
            <button type="button" onClick={onExploreAll} className="cta-pill text-sm font-medium">
              <span>Explore all categories</span>
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERIENCE_ITEMS.map((item) => (
            <div key={item.category} className={item.colClass}>
              <button
                type="button"
                onMouseEnter={() => setHovered(item.category)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(item.category)}
                onBlur={() => setHovered(null)}
                onClick={() => onSelectCategory(item.category)}
                className="group relative block w-full text-left"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-white/80 shadow-lg">
                  <EditorialImage
                    src={EDITORIAL_ASSETS.experiences[item.category].image}
                    alt={item.title}
                    fallbackGradient={CATEGORY_FALLBACK_GRADIENTS[item.category]}
                    className="h-full w-full group-hover:[&_img]:scale-105"
                  />
                  {/* Slide-up editorial white panel on hover matching seeitalytravel.com */}
                  <div className="absolute inset-0 z-20 flex translate-y-full flex-col items-center justify-center bg-white p-6 text-center text-[#3e3e3e] transition-transform duration-700 ease-[cubic-bezier(0.19,0.91,0.36,0.99)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
                    <h3 className="font-editorial text-3xl font-normal uppercase tracking-wide">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#3e3e3e]/80">
                      {item.description}
                    </p>
                    <span className="cta-underline mt-5 text-xs font-semibold uppercase tracking-[0.18em]">
                      Filter events
                    </span>
                  </div>
                </div>
                <p
                  className={cx(
                    'mt-3 font-editorial text-xl font-medium tracking-wide transition-colors duration-500',
                    hasVideo ? 'text-white' : 'text-[#3e3e3e] dark:text-ink-900',
                  )}
                >
                  {item.title.charAt(0) + item.title.slice(1).toLowerCase()}
                </p>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Browse without barriers',
    body: 'Explore every upcoming concert, theatre show, summit, and match freely — no account needed just to look around.',
  },
  {
    num: '02',
    title: 'Filter by mood & date',
    body: 'Narrow down by venue, category, date window, or ticket budget in real time until the right evening stands out.',
  },
  {
    num: '03',
    title: 'Sign in when ready',
    body: 'When you decide to book, log in or create an account in seconds so your tickets stay safely tied to your profile.',
  },
  {
    num: '04',
    title: 'Instant seat lock',
    body: 'Seat availability updates live as you confirm. Cancel anytime before the curtain rises right from My Bookings.',
  },
];

export function ProcessSection() {
  return (
    <section className="relative overflow-hidden bg-[#2c2c2c] px-4 pb-24 pt-40 text-white sm:px-8 sm:pt-56">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[34rem]">
        <EditorialImage
          src={EDITORIAL_ASSETS.processBg}
          alt=""
          fallbackGradient="from-[#4a3728] via-[#352b24] to-[#2c2c2c]"
          className="h-full w-full opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-[#2c2c2c]/65 to-[#2c2c2c]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* Floating centered white quote card */}
        <div className="mx-auto max-w-lg rounded-md bg-white px-8 py-12 text-center text-[#3e3e3e] shadow-2xl">
          <svg
            aria-hidden="true"
            className="mx-auto mb-6 h-10 w-24 text-[#f0ebd8]"
            viewBox="0 0 120 48"
            fill="currentColor"
          >
            <path d="M26 44c-10 0-18-8-18-19C8 12 18 3 32 1l3 6c-9 3-14 9-15 16 2-1 4-1 6-1 8 0 14 5 14 12s-6 10-14 10zm58 0c-10 0-18-8-18-19 0-13 10-22 24-24l3 6c-9 3-14 9-15 16 2-1 4-1 6-1 8 0 14 5 14 12s-6 10-14 10z" />
          </svg>
          <p className="font-editorial text-2xl leading-snug">
            &ldquo;From discovering a rooftop jazz set to holding confirmed tickets in my account —
            the entire booking took less than thirty seconds.&rdquo;
          </p>
          <p className="mt-6 text-sm font-semibold">Elena M., Season Ticket Holder</p>
          <p className="text-xs uppercase tracking-[0.18em] text-[#b6a38c]">Verified Guest</p>
        </div>

        <div className="mt-24 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c]">
              Our Process
            </p>
            <h2 className="font-editorial text-5xl font-normal uppercase leading-[0.9] tracking-tight sm:text-7xl">
              This is <br />
              how we book
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
            {PROCESS_STEPS.map((step) => (
              <article
                key={step.num}
                className="rounded-md border border-white/15 bg-white/[0.03] p-6 backdrop-blur-sm"
              >
                <div className="mb-3 flex items-baseline gap-3">
                  <span className="font-editorial text-3xl text-[#b6a38c]">{step.num}</span>
                  <h3 className="text-base font-semibold tracking-wide text-white">{step.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-white/75">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const REVIEWS = [
  {
    quote:
      'Every time we plan a weekend around a concert or theatre opening, Encore makes finding seats effortless. Real-time seat counts and instant cancellation peace of mind make all the difference.',
    author: 'Gregory & Lisa K.',
    context: 'Symphony & Theatre Guests',
  },
  {
    quote:
      'Being able to browse the full lineup, compare dates, and only sign in at the moment I lock my tickets is exactly how modern ticketing should feel.',
    author: 'Pam A.',
    context: 'Conference & Live Music',
  },
  {
    quote:
      'Booked four seats for the City Derby in seconds. Having every pass cleanly organized under My Bookings saved us at the gate.',
    author: 'Bernadette K.',
    context: 'Returning Member',
  },
];

export function ReviewsSection() {
  const [index, setIndex] = useState(0);
  const current = REVIEWS[index];

  const prev = () => setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
  const next = () => setIndex((i) => (i + 1) % REVIEWS.length);

  return (
    <section className="relative flex min-h-[38rem] items-center overflow-hidden bg-[#2c2c2c] px-4 py-24 sm:px-8">
      <EditorialVideo
        src={EDITORIAL_ASSETS.reviewsVideo}
        poster={EDITORIAL_ASSETS.reviewsPoster}
        fill
        className="pointer-events-none z-0"
        fallbackClassName="bg-gradient-to-br from-[#352a22] via-[#2c2c2c] to-[#1d1c1a]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-black/25" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#2c2c2c] to-transparent"
      />

      <div className="relative z-20 mx-auto w-full max-w-xl">
        <div className="relative rounded-md bg-white px-8 py-12 text-center text-[#3e3e3e] shadow-2xl sm:px-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c]">
            From our guests
          </p>
          <p className="mt-6 font-editorial text-2xl leading-relaxed text-[#3e3e3e]">
            &ldquo;{current.quote}&rdquo;
          </p>
          <div className="mt-6 text-sm">
            <p className="font-semibold">{current.author}</p>
            <p className="text-xs uppercase tracking-wider text-[#b6a38c]">{current.context}</p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="grid size-10 place-items-center rounded-full border border-[#e8dfd4] text-[#3e3e3e] transition hover:bg-[#f5f0e8]"
            >
              ‹
            </button>
            <span className="text-xs tracking-widest text-[#b6a38c]">
              0{index + 1} / 0{REVIEWS.length}
            </span>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="grid size-10 place-items-center rounded-full border border-[#e8dfd4] text-[#3e3e3e] transition hover:bg-[#f5f0e8]"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DualSplitAndFooter({
  isAuthenticated,
  onScrollToEvents,
}: {
  isAuthenticated: boolean;
  onScrollToEvents: () => void;
}) {
  const [email, setEmail] = useState('');

  const onSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('You are on the list for upcoming curations.');
    setEmail('');
  };

  return (
    <>
      {/* Dual split hover-reveal CTA panels */}
      <section className="grid bg-[#e8dfd4] text-[#3e3e3e] lg:grid-cols-2">
        <div className="group relative flex min-h-[24rem] flex-col items-center justify-center overflow-hidden border-b border-white/80 px-8 py-16 text-center lg:border-b-0 lg:border-r">
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
            <EditorialImage
              src={EDITORIAL_ASSETS.splitOrganizers}
              alt=""
              fallbackGradient="from-[#4a2f1e] to-[#2c2c2c]"
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-black/45" />
          </div>
          <div className="relative z-10 max-w-md transition-colors duration-500 group-hover:text-white">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c] group-hover:text-white/80">
              For event organizers
            </p>
            <h2 className="font-editorial text-4xl font-normal uppercase sm:text-5xl">
              Hosting an event?
            </h2>
            <p className="mt-4 text-sm leading-relaxed opacity-85">
              Publish dates, manage seat capacity, and track bookings seamlessly from the Encore
              studio dashboard.
            </p>
            <div className="mt-7">
              <Link
                to={isAuthenticated ? '/admin' : '/login'}
                className="cta-pill text-sm font-medium"
              >
                <span>{isAuthenticated ? 'Open organizer desk' : 'Organizer sign in'}</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="group relative flex min-h-[24rem] flex-col items-center justify-center overflow-hidden px-8 py-16 text-center">
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
            <EditorialImage
              src={EDITORIAL_ASSETS.splitReserve}
              alt=""
              fallbackGradient="from-[#2c3a36] to-[#2c2c2c]"
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-black/45" />
          </div>
          <div className="relative z-10 max-w-md transition-colors duration-500 group-hover:text-white">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#b6a38c] group-hover:text-white/80">
              Ready when you are
            </p>
            <h2 className="font-editorial text-4xl font-normal uppercase sm:text-5xl">
              Reserve your seats
            </h2>
            <p className="mt-4 text-sm leading-relaxed opacity-85">
              Every memorable night starts with a single ticket. Pick your event and confirm in
              seconds.
            </p>
            <div className="mt-7">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={onScrollToEvents}
                  className="cta-pill text-sm font-medium"
                >
                  <span>Browse lineup</span>
                </button>
              ) : (
                <Link to="/register" className="cta-pill text-sm font-medium">
                  <span>Create free account</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Dark charcoal editorial footer */}
      <footer className="bg-[#3e3e3e] text-white">
        <div className="bg-[#383838] px-4 py-14 sm:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
                Letters from Encore
              </p>
              <h3 className="font-editorial text-3xl font-normal text-white">
                Premieres, seat releases, and nights worth knowing.
              </h3>
            </div>
            <form onSubmit={onSubscribe} className="flex w-full max-w-md flex-wrap gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-xl border border-white/25 bg-[#3e3e3e] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#afc0bc] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl border border-white/30 bg-[#3e3e3e] px-5 py-3 text-sm font-medium text-white transition hover:border-[#afc0bc] hover:text-[#afc0bc]"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-editorial text-4xl font-semibold tracking-wide">✦ Encore</p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
                A boutique event ticketing experience built around live culture — concerts,
                conferences, stadium fixtures, and theatre nights with real-time seat confirmation.
              </p>
            </div>
            <div className="lg:col-span-3">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
                Explore
              </p>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li>
                  <button type="button" onClick={onScrollToEvents} className="hover:text-[#afc0bc]">
                    Upcoming Events
                  </button>
                </li>
                <li>
                  <a href="/#experiences" className="hover:text-[#afc0bc]">
                    Experiences
                  </a>
                </li>
                <li>
                  <Link to="/bookings" className="hover:text-[#afc0bc]">
                    My Bookings
                  </Link>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-4">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
                Account
              </p>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li>
                  <Link to="/login" className="hover:text-[#afc0bc]">
                    Log in to book
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-[#afc0bc]">
                    Create an account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45">
            <p>© {new Date().getFullYear()} Encore Event Ticketing. All rights reserved.</p>
            <p>Browse freely · Sign in required to reserve seats</p>
          </div>
        </div>
      </footer>
    </>
  );
}
