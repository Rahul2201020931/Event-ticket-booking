import type { EventCategory } from '../models/Event';

export interface SampleEvent {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  /** Days from the seed time; negative means the event is already over. */
  daysFromNow: number;
  /** Start hour in UTC (chosen so times read naturally in IST, e.g. 13 → 18:30 IST). */
  hourUtc: number;
  ticketPrice: number;
  seatsAvailable: number;
  totalSeats: number;
}

// Dates are relative to when the seed runs, so the demo always has upcoming events.
// Covers every category plus the edge cases the UI must show: sold out (seats 0),
// almost sold out (amber seats bar), a free event and one event in the past.
export const SAMPLE_EVENTS: SampleEvent[] = [
  {
    eventCode: 'CON-2027-001',
    name: 'Midnight Echoes Live',
    venue: 'Riverside Arena',
    category: 'concert',
    daysFromNow: 6,
    hourUtc: 13,
    ticketPrice: 59.99,
    seatsAvailable: 420,
    totalSeats: 500,
  },
  {
    eventCode: 'CON-2027-002',
    name: 'Jazz on the Terrace',
    venue: 'Bluebird Rooftop',
    category: 'concert',
    daysFromNow: 13,
    hourUtc: 12,
    ticketPrice: 35,
    seatsAvailable: 8,
    totalSeats: 60,
  },
  {
    eventCode: 'CON-2027-003',
    name: 'Symphony Under the Stars',
    venue: 'Lakeside Amphitheatre',
    category: 'concert',
    daysFromNow: 27,
    hourUtc: 14,
    ticketPrice: 75,
    seatsAvailable: 0,
    totalSeats: 300,
  },
  {
    eventCode: 'CNF-2027-001',
    name: 'Frontend Futures Summit',
    venue: 'Harbour Convention Centre',
    category: 'conference',
    daysFromNow: 9,
    hourUtc: 4,
    ticketPrice: 199,
    seatsAvailable: 250,
    totalSeats: 300,
  },
  {
    eventCode: 'CNF-2027-002',
    name: 'Open Data Meetup',
    venue: 'Civic Library Hall',
    category: 'conference',
    daysFromNow: 16,
    hourUtc: 11,
    ticketPrice: 0,
    seatsAvailable: 80,
    totalSeats: 80,
  },
  {
    eventCode: 'CNF-2027-003',
    name: 'Product Leaders Forum',
    venue: 'Grand Plaza Hotel',
    category: 'conference',
    daysFromNow: 41,
    hourUtc: 4,
    ticketPrice: 149.5,
    seatsAvailable: 120,
    totalSeats: 150,
  },
  {
    eventCode: 'SPT-2027-001',
    name: 'City Derby: Rovers vs United',
    venue: 'Northgate Stadium',
    category: 'sports',
    daysFromNow: 4,
    hourUtc: 10,
    ticketPrice: 45,
    seatsAvailable: 1200,
    totalSeats: 2000,
  },
  {
    eventCode: 'SPT-2027-002',
    name: 'Spring Half Marathon',
    venue: 'Old Town Waterfront',
    category: 'sports',
    daysFromNow: 20,
    hourUtc: 1,
    ticketPrice: 25,
    seatsAvailable: 600,
    totalSeats: 800,
  },
  {
    eventCode: 'SPT-2027-003',
    name: 'Basketball Finals Game 7',
    venue: 'Metro Dome',
    category: 'sports',
    daysFromNow: 34,
    hourUtc: 13,
    ticketPrice: 89,
    seatsAvailable: 15,
    totalSeats: 400,
  },
  {
    eventCode: 'THR-2027-001',
    name: 'Hamlet',
    venue: 'Royal Court Theatre',
    category: 'theatre',
    daysFromNow: 11,
    hourUtc: 13,
    ticketPrice: 55,
    seatsAvailable: 140,
    totalSeats: 220,
  },
  {
    eventCode: 'THR-2027-002',
    name: 'The Glass Menagerie',
    venue: 'Little Lantern Playhouse',
    category: 'theatre',
    daysFromNow: 23,
    hourUtc: 12,
    ticketPrice: 30,
    seatsAvailable: 60,
    totalSeats: 60,
  },
  {
    eventCode: 'THR-2027-003',
    name: 'Improv Night Classic',
    venue: 'Royal Court Theatre',
    category: 'theatre',
    daysFromNow: -3,
    hourUtc: 14,
    ticketPrice: 20,
    seatsAvailable: 40,
    totalSeats: 120,
  },
];
