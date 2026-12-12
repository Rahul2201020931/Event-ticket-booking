# Encore: Event Ticket Booking System

A full-stack MERN + TypeScript app where people browse upcoming events, book tickets without overselling, and manage their bookings, and admins create and restock events.

**Live demo:** _not deployed yet_. Deployment config for Render (backend, [render.yaml](render.yaml)) and Vercel (frontend, [frontend/vercel.json](frontend/vercel.json)) is included.

![Events page](docs/screenshots/02-events.png)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Setup](#setup)
- [Seeded admin login](#seeded-admin-login)
- [API reference](#api-reference)
- [Design decisions](#design-decisions)
- [Tests](#tests)
- [Screenshots](#screenshots)
- [My AI usage](#my-ai-usage)
- [Decisions log](#decisions-log)

## Features

**Visitors and users**

- Browse upcoming events without an account. Clicking **Book tickets** while logged out opens a "Sign in to book" dialog and continues to the ticket picker after login.
- Register (name, email, password and confirmation, with inline errors) and get logged in straight away; log in with the server's error shown on failure.
- Search and filter by name, venue, category, date range and price range. Text inputs are debounced, filters live in the URL so they survive a reload or a shared link, and on phones they collapse into a drawer.
- Event cards show a category badge, a large day/month block, price and a seats-left bar that turns amber below 20% of capacity and red when sold out.
- Book through a modal with a ticket stepper (1 to seats available) and a live total. The Book button reads **Sold out** or **Event started** and is disabled when booking is not possible.
- My Bookings lists every booking newest first with a status badge; **Cancel** appears only for confirmed bookings of events that have not started, and asks for confirmation.
- Seat counts refresh immediately after booking or cancelling. Every failed request shows the API's message in a toast.
- Dark mode toggle; the session is restored on reload; any 401 logs out and returns to `/login`.

**Admins**

- An admin panel to create, edit and delete events and add seats, with forms validated by the same rules as the API. A table on desktop, cards on phones.
- Admin links and routes are hidden from normal users, and every admin endpoint is blocked for them in the backend (403).

## Tech stack

| Layer          | Choice                                     | Why                                                                                                                                   |
| -------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Language       | TypeScript (strict) on both sides          | One language and shared mental model; the compiler catches contract mismatches early.                                                 |
| Backend        | Node.js + Express 5                        | Small, well-known, and Express 5 forwards async errors to the error handler without wrappers.                                         |
| Database       | MongoDB Atlas + Mongoose                   | Atlas is always a replica set, so multi-document transactions work for booking and cancelling.                                        |
| Auth           | JWT (`jsonwebtoken`) + `bcrypt`            | Stateless sessions that suit a separate SPA and API; bcrypt is the standard slow password hash.                                       |
| Validation     | zod                                        | One schema both validates the request and gives the handler a typed result.                                                           |
| Backend tests  | Jest + Supertest + `mongodb-memory-server` | Supertest calls the Express app directly; the in-memory replica set gives each test file a fresh database that supports transactions. |
| Frontend       | React 19 + Vite                            | Fast dev server and build; Vite's env handling covers `VITE_API_URL`.                                                                 |
| Styling        | Tailwind CSS                               | Palette, category colours and type scale are defined once in [tailwind.config.ts](frontend/tailwind.config.ts).                       |
| Routing        | React Router                               | `ProtectedRoute` and `AdminRoute` guard pages declaratively.                                                                          |
| Server state   | TanStack Query                             | Caching, loading states and invalidation after a booking, so seat counts update at once.                                              |
| HTTP           | Axios                                      | One instance attaches the JWT and handles every 401 in a single place.                                                                |
| Frontend tests | Vitest + React Testing Library             | Same API as Jest, runs on Vite's config; tests what the user sees.                                                                    |
| Code quality   | ESLint + Prettier, dotenv                  | Consistent style; configuration comes only from environment variables.                                                                |

**The in-memory MongoDB is used only by the automated tests.** The app itself always runs against a real MongoDB (Atlas).

## Setup

### Prerequisites

- Node.js 20 or newer (developed on Node 24) and npm
- A MongoDB Atlas cluster (the free tier works). A local MongoDB also works if it runs as a replica set, which transactions need.

### 1. Install

```bash
git clone <this repository>
cd event-booking
cd backend  && npm install
cd ../frontend && npm install
```

### 2. Environment variables

Copy the examples and fill them in:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

| Variable              | Where              | Example                                                                              | Meaning                              |
| --------------------- | ------------------ | ------------------------------------------------------------------------------------ | ------------------------------------ |
| `MONGO_URI`           | backend            | `mongodb+srv://user:pass@cluster.mongodb.net/event-booking`                          | Atlas connection string              |
| `JWT_SECRET`          | backend            | output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` | Signs JWTs                           |
| `JWT_EXPIRES_IN`      | backend            | `1d`                                                                                 | Token lifetime                       |
| `PORT`                | backend            | `4000`                                                                               | API port                             |
| `CLIENT_URL`          | backend            | `http://localhost:5173`                                                              | Frontend origin allowed by CORS      |
| `SEED_ADMIN_EMAIL`    | backend, seed only | `admin@example.com`                                                                  | Admin account the seed creates       |
| `SEED_ADMIN_PASSWORD` | backend, seed only | `Admin@12345`                                                                        | Its password (at least 8 characters) |
| `VITE_API_URL`        | frontend           | `http://localhost:4000/api`                                                          | API base URL, no trailing slash      |

The backend validates its variables at start-up and stops with a message naming anything missing.

### 3. Seed

```bash
cd backend
npm run seed
```

This creates the admin user and 12 sample events across all four categories, including one sold out, one in the past, two nearly sold out and one free. Event dates are relative to the day you run it. Running it again is safe: existing events are left untouched.

### 4. Run

In two terminals:

```bash
cd backend  && npm run dev     # API on http://localhost:4000
cd frontend && npm run dev     # app on http://localhost:5173
```

Production build: `npm run build && npm start` in `backend`, `npm run build` in `frontend` (static files in `frontend/dist`).

## Seeded admin login

With the values from `.env.example`:

- **Email:** `admin@example.com`
- **Password:** `Admin@12345`

If you changed `SEED_ADMIN_EMAIL` or `SEED_ADMIN_PASSWORD`, use your values. **Admins are created only by the seed script.** Registering always creates a normal user, even if the request asks for the admin role.

## API reference

All routes are under `/api`. Send `Authorization: Bearer <token>` on every route except register, login, health and the two event listing routes.

| Method | Path                        | Access        | Body or query                                                       | Success                                                     |
| ------ | --------------------------- | ------------- | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| GET    | `/api/health`               | Public        |                                                                     | 200 `{ "status": "ok" }`                                    |
| POST   | `/api/auth/register`        | Public        | `{ name, email, password }`, password at least 8 characters         | 201 `{ token, user }`                                       |
| POST   | `/api/auth/login`           | Public        | `{ email, password }`                                               | 200 `{ token, user }`                                       |
| GET    | `/api/events`               | Public        |                                                                     | 200, upcoming events sorted by date                         |
| GET    | `/api/events/search`        | Public        | `name, venue, category, from, to, minPrice, maxPrice`, all optional | 200, matching upcoming events                               |
| POST   | `/api/events`               | Admin         | all event fields                                                    | 201 event                                                   |
| PUT    | `/api/events/:id`           | Admin         | any event fields                                                    | 200 event                                                   |
| DELETE | `/api/events/:id`           | Admin         |                                                                     | 204                                                         |
| POST   | `/api/events/:id/book`      | User          | `{ "tickets": 2 }`                                                  | 201 booking                                                 |
| POST   | `/api/events/:id/add-seats` | Admin         | `{ "seats": 50 }`                                                   | 200 event                                                   |
| GET    | `/api/bookings/me`          | User          |                                                                     | 200, the caller's bookings with event details, newest first |
| POST   | `/api/bookings/:id/cancel`  | Booking owner |                                                                     | 200 updated booking                                         |

### Examples

**Register**

```http
POST /api/auth/register
Content-Type: application/json

{ "name": "Asha Rao", "email": "asha@example.com", "password": "supersecret" }
```

```json
201 Created
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "6650c0...", "name": "Asha Rao", "email": "asha@example.com", "role": "user", "createdAt": "...", "updatedAt": "..." }
}
```

**Create an event (admin)**

```http
POST /api/events
Authorization: Bearer <admin token>

{
  "eventCode": "CON-2027-010",
  "name": "Midnight Echoes Live",
  "venue": "Riverside Arena",
  "category": "concert",
  "dateTime": "2027-03-14T19:30:00.000Z",
  "ticketPrice": 59.99,
  "seatsAvailable": 500
}
```

`totalSeats` (capacity) is optional and defaults to `seatsAvailable`. The response is the event with `id`, the fields above, `totalSeats`, `createdAt` and `updatedAt`.

**Search**

```http
GET /api/events/search?category=concert&venue=arena&minPrice=20&maxPrice=80&from=2027-01-01
```

`name` and `venue` match any part of the text, ignoring case; the input is regex-escaped. `from` and `to` filter the date; `minPrice` and `maxPrice` filter the price. Invalid dates or numbers, or `minPrice > maxPrice`, return 400.

**Book**

```http
POST /api/events/6650c1.../book
Authorization: Bearer <token>

{ "tickets": 2 }
```

```json
201 Created
{
  "id": "6650c2...",
  "user": "6650c0...",
  "event": { "id": "6650c1...", "name": "Midnight Echoes Live", "seatsAvailable": 498, "...": "..." },
  "tickets": 2,
  "unitPrice": 59.99,
  "totalPrice": 119.98,
  "status": "confirmed",
  "bookedAt": "2026-12-12T10:00:00.000Z"
}
```

**Cancel**

```http
POST /api/bookings/6650c2.../cancel
Authorization: Bearer <token>
```

Returns 200 with the booking, now `"status": "cancelled"` and `cancelledAt` set. The seats go back to the event.

### Errors

Every error has the same shape:

```json
{ "error": { "code": "DUPLICATE_EVENT_CODE", "message": "Event code CON-2027-010 already exists" } }
```

| Status | When                                                                           | Codes                                                                                            |
| ------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 400    | Invalid input or a business rule                                               | `VALIDATION_ERROR`, `INVALID_JSON`, `EVENT_STARTED`, `NOT_ENOUGH_SEATS`, `SEATS_EXCEED_CAPACITY` |
| 401    | Missing, invalid or expired token; wrong login                                 | `UNAUTHORIZED`, `INVALID_CREDENTIALS`                                                            |
| 403    | Not allowed (normal user on an admin route, cancelling someone else's booking) | `FORBIDDEN`                                                                                      |
| 404    | Unknown route or id, including malformed ids                                   | `NOT_FOUND`, `EVENT_NOT_FOUND`, `BOOKING_NOT_FOUND`                                              |
| 409    | Conflict                                                                       | `DUPLICATE_EMAIL`, `DUPLICATE_EVENT_CODE`, `ALREADY_CANCELLED`, `EVENT_HAS_BOOKINGS`             |
| 500    | Real crashes only; no internal details are returned                            | `INTERNAL_ERROR`                                                                                 |

## Design decisions

**Booking is one transaction.** Inside a MongoDB transaction the service runs

```js
Event.findOneAndUpdate(
  { _id, seatsAvailable: { $gte: tickets }, dateTime: { $gt: now } },
  { $inc: { seatsAvailable: -tickets } },
);
```

and then creates the booking. The seat check and the decrement are a single atomic operation, so two people booking the last seats at the same moment can never both succeed. If nothing matches, the service works out why (event not found, already started, not enough seats) and returns the matching error. Tests fire 2 and 12 parallel requests at the last seats and check that it never oversells.

**Cancelling is one transaction too.** It sets the booking to `cancelled`, sets `cancelledAt` and gives the seats back with `$inc`. The status change is conditional on the booking still being confirmed, so two parallel cancels return the seats only once.

**Price snapshot.** A booking stores `unitPrice` and `totalPrice = unitPrice × tickets` when it is made, and they are never recomputed. Changing an event's price later does not change past bookings.

**Events with confirmed bookings cannot be deleted.** Deleting one returns 409 `EVENT_HAS_BOOKINGS`. Silently deleting would leave customers holding bookings for an event that no longer exists. Admins cannot cancel other people's bookings, so the event stays until its bookings are cancelled by their owners; it can still be edited. The check and the delete run in one transaction.

**Capacity (`totalSeats`).** The spec's model only has `seatsAvailable`, but "amber below 20%" needs a total. `totalSeats` is set when an event is created, raised by add-seats, and the API refuses any update that would push seats above capacity.

**Roles come from the database.** `requireAdmin` reads the user's role from the database, not just from the token, so demoting an admin takes effect at once and a tampered token cannot grant admin rights.

**The in-memory database is for tests only.** Each test file starts its own `MongoMemoryReplSet`, so tests are isolated and transactions behave as in Atlas. The running app never uses it.

More decisions, with reasons, are in the [decisions log](#decisions-log) below.

## Tests

```bash
cd backend  && npm test            # or npm run test:coverage
cd frontend && npm test            # or npm run test:coverage
```

Latest results (2026-12-12):

| Suite                                     | Tests           | Result     | Line coverage |
| ----------------------------------------- | --------------- | ---------- | ------------- |
| Backend (Jest + Supertest)                | 167 in 13 files | all passed | 99.42%        |
| Frontend (Vitest + React Testing Library) | 71 in 18 files  | all passed | 83.13%        |

Every business rule has at least one backend test, including "seats unchanged on failure" for each invalid ticket count. The full report, with per-file coverage and the manual browser checks (accessibility audit, responsive layout, end-to-end flows), is in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Screenshots

|                                                                              |                                                                                                 |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| **Login**<br>![Login](docs/screenshots/01-login.png)                         | **Sign in to book (logged out)**<br>![Sign in to book](docs/screenshots/00-sign-in-to-book.png) |
| **Events**<br>![Events](docs/screenshots/02-events.png)                      | **Events with filters**<br>![Filtered events](docs/screenshots/03-events-filtered.png)          |
| **Booking modal**<br>![Booking modal](docs/screenshots/04-booking-modal.png) | **My Bookings**<br>![My Bookings](docs/screenshots/05-my-bookings.png)                          |
| **Admin panel**<br>![Admin](docs/screenshots/06-admin.png)                   | **Admin form validation**<br>![Admin form](docs/screenshots/07-admin-form-validation.png)       |
| **Dark mode**<br>![Dark mode](docs/screenshots/11-dark-mode.png)             |                                                                                                 |

**Mobile (375 px)**

| Events                                                  | Filters drawer                                            | Admin                                                 |
| ------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| ![Mobile events](docs/screenshots/08-mobile-events.png) | ![Mobile filters](docs/screenshots/09-mobile-filters.png) | ![Mobile admin](docs/screenshots/10-mobile-admin.png) |

## My AI usage

**Tool:** Claude Code (Claude Opus 5.5), used in VS Code throughout the build.

**What I used it for**

- Scaffolding the backend and frontend tooling, and choosing versions that work together (TypeScript 6 for ts-jest and typescript-eslint).
- Writing the failing tests first for each phase, then the code that made them pass: auth, events, search, the booking and cancel transactions, the seed script and the frontend.
- Debugging: `npm run dev` failing before `server.ts` existed, and the MongoDB driver failing to connect inside Jest.
- Browser checks in headless Chrome: a 17-step regression, an axe-core accessibility audit in both themes, responsive layout checks, and these screenshots.

**How I checked its output**

- I worked one phase at a time and reviewed each phase before moving on.
- Every rule in the spec has a backend test, and I read the tests to make sure they assert the rule rather than the implementation.
- I ran the concurrency tests repeatedly to make sure they are not flaky.
- I made the calls where the spec was silent or the AI raised a trade-off: adding `totalSeats`, blocking deletion of events with bookings, and making the event list public.

A phase-by-phase log is in [docs/AI_USAGE.md](docs/AI_USAGE.md).

**Reflection**

_To be written by me._

## Decisions log

Every choice made where the spec was silent or ambiguous, recorded as it was made.

| #   | Decision                                                                                                                                                                                                                                                                                     | Why                                                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Restarted from scratch rather than adapting the earlier Vitest/bcryptjs scaffold.                                                                                                                                                                                                            | Match the spec exactly (Jest, bcrypt, folder layout).                                                                                                                                                                                             |
| 2   | Backend compiles to CommonJS (`module: Node16`, no `"type": "module"`).                                                                                                                                                                                                                      | Jest + ts-jest work without experimental ESM flags.                                                                                                                                                                                               |
| 3   | TypeScript pinned to 6.0.x.                                                                                                                                                                                                                                                                  | ts-jest (`<7`) and typescript-eslint (`<6.1`) do not support TS 7 yet.                                                                                                                                                                            |
| 4   | Tailwind v4 loads `tailwind.config.ts` through `@config`.                                                                                                                                                                                                                                    | Spec asks for the palette to live once in `tailwind.config`.                                                                                                                                                                                      |
| 5   | The in-memory MongoDB (`mongodb-memory-server`) is used **only** by automated tests. The app always talks to MongoDB Atlas.                                                                                                                                                                  | The brief rules out an in-memory DB for the app.                                                                                                                                                                                                  |
| 6   | Config is validated with zod at startup (`src/config/env.ts`); the server refuses to start and lists every missing variable.                                                                                                                                                                 | Fail fast instead of crashing later on `undefined`.                                                                                                                                                                                               |
| 7   | One error handler maps `AppError` → its status, `ZodError` → 400, Mongoose `CastError` (malformed id) → 404, bad JSON → 400, anything else → generic 500 (details logged, never sent).                                                                                                       | Single `{ error: { code, message } }` shape, no leaked internals.                                                                                                                                                                                 |
| 8   | Tests set their own env in `tests/setupEnv.ts`.                                                                                                                                                                                                                                              | Tests never depend on a developer's `.env`.                                                                                                                                                                                                       |
| 9   | `requireAuth` loads the user from the database on every request; `requireAdmin` checks that database role, not the role claimed in the JWT.                                                                                                                                                  | Deleted users are locked out and role changes apply immediately; a forged/stale token cannot grant admin.                                                                                                                                         |
| 10  | Login returns the same 401 `INVALID_CREDENTIALS` for unknown email and wrong password, and compares against a dummy hash when the email is unknown.                                                                                                                                          | Prevents discovering which emails are registered (by message or by timing).                                                                                                                                                                       |
| 11  | `register` ignores any `role` in the body (zod strips unknown keys, service hard-codes `user`).                                                                                                                                                                                              | Admins are created only by the seed script.                                                                                                                                                                                                       |
| 12  | Passwords: 8–72 characters, hashed with bcrypt (`BCRYPT_ROUNDS`, default 12; tests use 4).                                                                                                                                                                                                   | bcrypt ignores bytes past 72, so longer passwords are rejected instead of silently truncated.                                                                                                                                                     |
| 13  | Test helper passes `runtimeAdapters: { os }` when connecting.                                                                                                                                                                                                                                | MongoDB driver 7 loads `os` via dynamic `import()`, which Jest's CommonJS sandbox can't run; without this the handshake fails with "Missing required sub-document 'driver'". Test-only.                                                           |
| 14  | Deleting an event with **confirmed** bookings returns 409 `EVENT_HAS_BOOKINGS`; an event whose bookings are all cancelled can be deleted. The check and delete run in one transaction.                                                                                                       | Never strand a paying customer's booking. Concurrent bookings write the same event document, so the transaction turns a race into a write conflict instead of an orphaned booking.                                                                |
| 15  | `dateTime` must be an ISO 8601 date-time with timezone (e.g. `2027-03-01T19:30:00Z`) and in the future, on create **and** on update.                                                                                                                                                         | Unambiguous across timezones; an admin cannot reschedule an event into the past.                                                                                                                                                                  |
| 16  | `ticketPrice` is a number ≥ 0 with at most 2 decimals; strings such as `"50"` are rejected, not coerced.                                                                                                                                                                                     | Money stays exact to the cent; the API contract stays strict.                                                                                                                                                                                     |
| 17  | `eventCode` is trimmed and upper-cased before the unique check, so `con-001` and `CON-001` collide.                                                                                                                                                                                          | Codes are identifiers people read aloud; case must not create duplicates.                                                                                                                                                                         |
| 18  | `GET /api/events` returns a plain array (no pagination).                                                                                                                                                                                                                                     | Matches the spec; the catalogue is small. Pagination is a listed future improvement.                                                                                                                                                              |
| 19  | Search `from`/`to` accept an ISO date (`2027-03-01`) or date-time with timezone. A date-only `to` covers the whole day (UTC); `minPrice`/`maxPrice` are inclusive.                                                                                                                           | `from=to=<day>` naturally means "events on that day".                                                                                                                                                                                             |
| 20  | Empty search parameters (`?name=`) are ignored; malformed ones (`abc`, `-1`, `1e3`, impossible dates, repeated params) return 400, as do `minPrice > maxPrice` and `from > to`.                                                                                                              | Cleared filter inputs are harmless, while bad input never silently changes results.                                                                                                                                                               |
| 21  | `name`/`venue` search uses a case-insensitive regex built from **escaped** input.                                                                                                                                                                                                            | `.*` or `(` are matched literally; user input can never run as a pattern (no ReDoS).                                                                                                                                                              |
| 22  | `GET /api/events` is `searchEvents({})`, so listing and search share one query path.                                                                                                                                                                                                         | One place enforces "upcoming only, soonest first".                                                                                                                                                                                                |
| 23  | Booking = one transaction: conditional `findOneAndUpdate({ _id, seatsAvailable ≥ n, dateTime > now }, $inc −n)` then insert the booking. On no match, the reason is worked out in order: not found (404) → started (400 `EVENT_STARTED`) → not enough seats (400 `NOT_ENOUGH_SEATS`).        | The seat check and decrement are one atomic operation, so parallel buyers cannot oversell; the transaction ties seats and booking together. Tested with 2 and 12 parallel requests.                                                               |
| 24  | "More tickets than available" returns **400** `NOT_ENOUGH_SEATS` (not 409).                                                                                                                                                                                                                  | Spec rule 2 lists `tickets ≤ seatsAvailable` with the other 400 ticket-count rules.                                                                                                                                                               |
| 25  | `unitPrice` is copied from the event at booking time and `totalPrice` is stored, rounded to cents; neither is ever recomputed.                                                                                                                                                               | Later price changes never alter what a customer paid.                                                                                                                                                                                             |
| 26  | Cancel checks, in order: exists (404) → owner (403) → not already cancelled (409) → event not started (400). Admins cannot cancel other users' bookings.                                                                                                                                     | Ownership first, so non-owners learn nothing about a booking's state. The spec says "booking owner" only.                                                                                                                                         |
| 27  | Book and cancel responses, and `GET /api/bookings/me`, include the populated event.                                                                                                                                                                                                          | The frontend can refresh the card/row without a second request.                                                                                                                                                                                   |
| 28  | Add seats uses `$inc`, never read-modify-write.                                                                                                                                                                                                                                              | A concurrent booking's decrement is never overwritten.                                                                                                                                                                                            |
| 29  | Seed logic lives in `src/seed/` (tested, in coverage); `scripts/seed.ts` only connects, runs it and disconnects.                                                                                                                                                                             | The seed is part of the deliverable, so it is tested like the rest.                                                                                                                                                                               |
| 30  | Seeding is idempotent: events are upserted by `eventCode` with `$setOnInsert`, the admin is upserted by email. Re-running never resets seats changed by real bookings.                                                                                                                       | Safe to run against a live demo database.                                                                                                                                                                                                         |
| 31  | Seeded event dates are relative to the moment the seed runs.                                                                                                                                                                                                                                 | Reviewers always get upcoming events, whenever they clone the repo.                                                                                                                                                                               |
| 32  | Admin credentials come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`; seeding resets that account's password and role to admin.                                                                                                                                                            | No hard-coded credentials, and the README login always works after `npm run seed`.                                                                                                                                                                |
| 33  | Added `Event.totalSeats` (capacity), beyond the spec's model. Optional on create (defaults to `seatsAvailable`), raised by add-seats, never changed by bookings. `seatsAvailable ≤ totalSeats` is enforced atomically in the update filter (400 `SEATS_EXCEED_CAPACITY`).                    | The UI's seats-left bar must turn amber "below 20%", which needs a capacity. Chosen with the project owner.                                                                                                                                       |
| 34  | Frontend forms validate with zod schemas that mirror the backend's (`src/lib/validation.ts`).                                                                                                                                                                                                | "Forms validated the same way as the API"; the API stays the real gatekeeper.                                                                                                                                                                     |
| 35  | Session (`{ token, user }`) is stored in `localStorage` and restored synchronously on load; any 401 outside login/register clears it and redirects to `/login` (axios interceptor → AuthProvider).                                                                                           | Spec: survive reloads, log out on 401. Login's own 401 is a form error, not an expired session.                                                                                                                                                   |
| 36  | All request errors raise a toast from one place (React Query `QueryCache`/`MutationCache` `onError`), except 401s, which show a single "session expired" toast.                                                                                                                              | "Show the API's error message in a toast for every failed request" without duplicating handlers.                                                                                                                                                  |
| 37  | Toasts, modal and focus trap are hand-rolled (~150 lines) instead of adding libraries.                                                                                                                                                                                                       | Spec: no extra frameworks without asking; keeps the bundle and the review surface small.                                                                                                                                                          |
| 38  | Search filters live in the URL; text inputs are debounced (350 ms); date filters send `YYYY-MM-DD`.                                                                                                                                                                                          | Shareable/reloadable searches without a request per keystroke.                                                                                                                                                                                    |
| 39  | Admin list uses `GET /api/events`, so it shows upcoming events only.                                                                                                                                                                                                                         | The spec has no "all events" endpoint; past events can't be booked or edited into the future anyway.                                                                                                                                              |
| 40  | Seed event hours are chosen to read naturally in IST (e.g. 13:00 UTC → 18:30 IST).                                                                                                                                                                                                           | Times are stored in UTC and shown in the viewer's timezone; UTC evening hours looked like after-midnight shows locally.                                                                                                                           |
| 41  | Prices are shown in USD (`Intl.NumberFormat`).                                                                                                                                                                                                                                               | The spec names no currency.                                                                                                                                                                                                                       |
| 42  | Dark mode swaps the neutral palette through CSS variables (`--ink-*`, `--surface` in `index.css`); a tiny inline script applies the saved/OS theme before first paint.                                                                                                                       | One switch instead of `dark:` classes on every element, and no light flash on load.                                                                                                                                                               |
| 43  | Primary buttons use `ember-700` (white text 6.1:1). `ember-600` measured 4.4:1 in the axe audit, so it is used only for decorative fills.                                                                                                                                                    | WCAG AA 4.5:1 for text.                                                                                                                                                                                                                           |
| 44  | Accessibility was audited with axe-core (WCAG 2.1 A/AA + best practice) on every page and dialog in light and dark mode: 0 violations. Keyboard path (Tab to Book → dialog → Esc → focus returns) verified in a real browser.                                                                | Spec asks for semantic HTML, labels, focus rings, keyboard modals and 4.5:1 contrast.                                                                                                                                                             |
| 45  | Admin events render as a table from the `md` breakpoint and as stacked cards on phones.                                                                                                                                                                                                      | No horizontal scrolling at 375 px.                                                                                                                                                                                                                |
| 46  | Browsing is public: `GET /api/events` and `GET /api/events/search` need no token; booking, cancelling and all admin routes still require login. Clicking **Book tickets** while logged out opens a "Sign in to book" dialog that logs in inline and continues straight to the ticket picker. | Deviates from the spec's "User" access on the event list, so visitors can see what is on before creating an account. Booking itself stays protected in the backend.                                                                               |
| 47  | The hero video plays with sound while the hero is on screen and is muted once it scrolls away (back on when it returns). A Mute/Unmute button lets visitors control it.                                                                                                                      | Browsers block sound until the visitor's first click, tap or key press, so until then the video plays muted and the sound starts on that first interaction. The button gives everyone a way to stop audio that starts automatically (WCAG 1.4.2). |
