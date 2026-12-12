# Event Ticket Booking System

A full-stack MERN + TypeScript app for browsing events, booking tickets and managing events as an admin.

> Work in progress. Full setup, API reference and screenshots are added in the delivery phase.

## Structure

```
backend/   Express + Mongoose API (Jest + Supertest)
frontend/  React + Vite + Tailwind SPA (Vitest + React Testing Library)
```

## Quick start (dev)

```bash
cd backend  && npm install && cp .env.example .env && npm test
cd frontend && npm install && cp .env.example .env && npm test
```

## Decisions log

| # | Decision | Why |
|---|----------|-----|
| 1 | Restarted from scratch rather than adapting the earlier Vitest/bcryptjs scaffold. | Match the spec exactly (Jest, bcrypt, folder layout). |
| 2 | Backend compiles to CommonJS (`module: Node16`, no `"type": "module"`). | Jest + ts-jest work without experimental ESM flags. |
| 3 | TypeScript pinned to 6.0.x. | ts-jest (`<7`) and typescript-eslint (`<6.1`) do not support TS 7 yet. |
| 4 | Tailwind v4 loads `tailwind.config.ts` through `@config`. | Spec asks for the palette to live once in `tailwind.config`. |
| 5 | The in-memory MongoDB (`mongodb-memory-server`) is used **only** by automated tests. The app always talks to MongoDB Atlas. | The brief rules out an in-memory DB for the app. |
| 6 | Config is validated with zod at startup (`src/config/env.ts`); the server refuses to start and lists every missing variable. | Fail fast instead of crashing later on `undefined`. |
| 7 | One error handler maps `AppError` → its status, `ZodError` → 400, Mongoose `CastError` (malformed id) → 404, bad JSON → 400, anything else → generic 500 (details logged, never sent). | Single `{ error: { code, message } }` shape, no leaked internals. |
| 8 | Tests set their own env in `tests/setupEnv.ts`. | Tests never depend on a developer's `.env`. |
| 9 | `requireAuth` loads the user from the database on every request; `requireAdmin` checks that database role, not the role claimed in the JWT. | Deleted users are locked out and role changes apply immediately; a forged/stale token cannot grant admin. |
| 10 | Login returns the same 401 `INVALID_CREDENTIALS` for unknown email and wrong password, and compares against a dummy hash when the email is unknown. | Prevents discovering which emails are registered (by message or by timing). |
| 11 | `register` ignores any `role` in the body (zod strips unknown keys, service hard-codes `user`). | Admins are created only by the seed script. |
| 12 | Passwords: 8–72 characters, hashed with bcrypt (`BCRYPT_ROUNDS`, default 12; tests use 4). | bcrypt ignores bytes past 72, so longer passwords are rejected instead of silently truncated. |
| 13 | Test helper passes `runtimeAdapters: { os }` when connecting. | MongoDB driver 7 loads `os` via dynamic `import()`, which Jest's CommonJS sandbox can't run; without this the handshake fails with "Missing required sub-document 'driver'". Test-only. |
| 14 | Deleting an event with **confirmed** bookings returns 409 `EVENT_HAS_BOOKINGS`; an event whose bookings are all cancelled can be deleted. The check and delete run in one transaction. | Never strand a paying customer's booking. Concurrent bookings write the same event document, so the transaction turns a race into a write conflict instead of an orphaned booking. |
| 15 | `dateTime` must be an ISO 8601 date-time with timezone (e.g. `2027-03-01T19:30:00Z`) and in the future, on create **and** on update. | Unambiguous across timezones; an admin cannot reschedule an event into the past. |
| 16 | `ticketPrice` is a number ≥ 0 with at most 2 decimals; strings such as `"50"` are rejected, not coerced. | Money stays exact to the cent; the API contract stays strict. |
| 17 | `eventCode` is trimmed and upper-cased before the unique check, so `con-001` and `CON-001` collide. | Codes are identifiers people read aloud; case must not create duplicates. |
| 18 | `GET /api/events` returns a plain array (no pagination). | Matches the spec; the catalogue is small. Pagination is a listed future improvement. |
| 19 | Search `from`/`to` accept an ISO date (`2027-03-01`) or date-time with timezone. A date-only `to` covers the whole day (UTC); `minPrice`/`maxPrice` are inclusive. | `from=to=<day>` naturally means "events on that day". |
| 20 | Empty search parameters (`?name=`) are ignored; malformed ones (`abc`, `-1`, `1e3`, impossible dates, repeated params) return 400, as do `minPrice > maxPrice` and `from > to`. | Cleared filter inputs are harmless, while bad input never silently changes results. |
| 21 | `name`/`venue` search uses a case-insensitive regex built from **escaped** input. | `.*` or `(` are matched literally; user input can never run as a pattern (no ReDoS). |
| 22 | `GET /api/events` is `searchEvents({})`, so listing and search share one query path. | One place enforces "upcoming only, soonest first". |
| 23 | Booking = one transaction: conditional `findOneAndUpdate({ _id, seatsAvailable ≥ n, dateTime > now }, $inc −n)` then insert the booking. On no match, the reason is worked out in order: not found (404) → started (400 `EVENT_STARTED`) → not enough seats (400 `NOT_ENOUGH_SEATS`). | The seat check and decrement are one atomic operation, so parallel buyers cannot oversell; the transaction ties seats and booking together. Tested with 2 and 12 parallel requests. |
| 24 | "More tickets than available" returns **400** `NOT_ENOUGH_SEATS` (not 409). | Spec rule 2 lists `tickets ≤ seatsAvailable` with the other 400 ticket-count rules. |
| 25 | `unitPrice` is copied from the event at booking time and `totalPrice` is stored, rounded to cents; neither is ever recomputed. | Later price changes never alter what a customer paid. |
| 26 | Cancel checks, in order: exists (404) → owner (403) → not already cancelled (409) → event not started (400). Admins cannot cancel other users' bookings. | Ownership first, so non-owners learn nothing about a booking's state. The spec says "booking owner" only. |
| 27 | Book and cancel responses, and `GET /api/bookings/me`, include the populated event. | The frontend can refresh the card/row without a second request. |
| 28 | Add seats uses `$inc`, never read-modify-write. | A concurrent booking's decrement is never overwritten. |
| 29 | Seed logic lives in `src/seed/` (tested, in coverage); `scripts/seed.ts` only connects, runs it and disconnects. | The seed is part of the deliverable, so it is tested like the rest. |
| 30 | Seeding is idempotent: events are upserted by `eventCode` with `$setOnInsert`, the admin is upserted by email. Re-running never resets seats changed by real bookings. | Safe to run against a live demo database. |
| 31 | Seeded event dates are relative to the moment the seed runs. | Reviewers always get upcoming events, whenever they clone the repo. |
| 32 | Admin credentials come from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`; seeding resets that account's password and role to admin. | No hard-coded credentials, and the README login always works after `npm run seed`. |
| 33 | Added `Event.totalSeats` (capacity), beyond the spec's model. Optional on create (defaults to `seatsAvailable`), raised by add-seats, never changed by bookings. `seatsAvailable ≤ totalSeats` is enforced atomically in the update filter (400 `SEATS_EXCEED_CAPACITY`). | The UI's seats-left bar must turn amber "below 20%", which needs a capacity. Chosen with the project owner. |
| 34 | Frontend forms validate with zod schemas that mirror the backend's (`src/lib/validation.ts`). | "Forms validated the same way as the API"; the API stays the real gatekeeper. |
| 35 | Session (`{ token, user }`) is stored in `localStorage` and restored synchronously on load; any 401 outside login/register clears it and redirects to `/login` (axios interceptor → AuthProvider). | Spec: survive reloads, log out on 401. Login's own 401 is a form error, not an expired session. |
| 36 | All request errors raise a toast from one place (React Query `QueryCache`/`MutationCache` `onError`), except 401s, which show a single "session expired" toast. | "Show the API's error message in a toast for every failed request" without duplicating handlers. |
| 37 | Toasts, modal and focus trap are hand-rolled (~150 lines) instead of adding libraries. | Spec: no extra frameworks without asking; keeps the bundle and the review surface small. |
| 38 | Search filters live in the URL; text inputs are debounced (350 ms); date filters send `YYYY-MM-DD`. | Shareable/reloadable searches without a request per keystroke. |
| 39 | Admin list uses `GET /api/events`, so it shows upcoming events only. | The spec has no "all events" endpoint; past events can't be booked or edited into the future anyway. |
| 40 | Seed event hours are chosen to read naturally in IST (e.g. 13:00 UTC → 18:30 IST). | Times are stored in UTC and shown in the viewer's timezone; UTC evening hours looked like after-midnight shows locally. |
| 41 | Prices are shown in USD (`Intl.NumberFormat`). | The spec names no currency. |
| 42 | Dark mode swaps the neutral palette through CSS variables (`--ink-*`, `--surface` in `index.css`); a tiny inline script applies the saved/OS theme before first paint. | One switch instead of `dark:` classes on every element, and no light flash on load. |
| 43 | Primary buttons use `ember-700` (white text 6.1:1). `ember-600` measured 4.4:1 in the axe audit, so it is used only for decorative fills. | WCAG AA 4.5:1 for text. |
| 44 | Accessibility was audited with axe-core (WCAG 2.1 A/AA + best practice) on every page and dialog in light and dark mode: 0 violations. Keyboard path (Tab to Book → dialog → Esc → focus returns) verified in a real browser. | Spec asks for semantic HTML, labels, focus rings, keyboard modals and 4.5:1 contrast. |
| 45 | Admin events render as a table from the `md` breakpoint and as stacked cards on phones. | No horizontal scrolling at 375 px. |
