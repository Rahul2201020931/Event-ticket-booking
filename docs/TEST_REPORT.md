# Test report

Generated on 2026-12-12 by running `npm run test:coverage` in each folder on Node 24, Windows 11.

| Suite    | Runner                                                    | Files | Tests | Result     | Line coverage |
| -------- | --------------------------------------------------------- | ----- | ----- | ---------- | ------------- |
| Backend  | Jest 30 + Supertest + mongodb-memory-server (replica set) | 13    | 167   | all passed | 99.42%        |
| Frontend | Vitest 5 + React Testing Library (jsdom)                  | 18    | 71    | all passed | 83.13%        |

The spec's target of at least 80% backend line coverage is met.

## Backend suites

| File                     | What it covers                                                                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `smoke.test.ts`          | Test harness runs                                                                                                                                                                                                                                                   |
| `health.test.ts`         | `GET /api/health`, unknown routes return 404 in the error shape                                                                                                                                                                                                     |
| `env.test.ts`            | Config is validated at start-up; missing variables fail fast with a helpful message                                                                                                                                                                                 |
| `errorHandler.test.ts`   | One error shape; validation 400, malformed id 404, bad JSON 400, crashes 500 without details                                                                                                                                                                        |
| `auth.test.ts`           | Register (201, duplicate 409, invalid 400, no password returned, cannot register as admin), login (200, same 401 message for wrong password and unknown email)                                                                                                      |
| `authMiddleware.test.ts` | Missing or expired tokens 401; deleted user 401; normal user 403 on admin routes; role read from the database, not the token                                                                                                                                        |
| `events.test.ts`         | Create (201, duplicate code 409, missing fields 400, past date 400), update (keep own code, steal code 409, unknown id 404), delete (204, 409 with confirmed bookings), list upcoming only                                                                          |
| `search.test.ts`         | Each filter alone, combined filters, regex escaping, invalid dates and numbers 400, `minPrice > maxPrice` 400                                                                                                                                                       |
| `escapeRegex.test.ts`    | Every regex metacharacter is escaped                                                                                                                                                                                                                                |
| `bookings.test.ts`       | Booking success and stored total; 0, -1, 2.5, "2", null, missing and too many all 400 with seats unchanged; past event 400; price snapshot; 2-way and 12-way concurrency never oversell; add seats (200, invalid 400, non-admin 403); my bookings only the caller's |
| `cancel.test.ts`         | Owner cancels and seats return; other user 403; second cancel 409; started event 400; parallel double-cancel returns seats once                                                                                                                                     |
| `seed.test.ts`           | Admin can log in, all categories present, one past and one sold-out event, safe to re-run, never overwrites live seat counts                                                                                                                                        |
| `capacity.test.ts`       | `totalSeats` defaults to seats, add-seats raises both, seats can never exceed capacity                                                                                                                                                                              |

## Frontend suites

Book button labels (sold out, event started), booking modal limits and live total, Cancel shown only for cancellable bookings, admin link and route hidden from normal users, login and register forms, 401 interceptor, URL-synced debounced filters, modal focus trap and Esc, theme toggle, admin page, events page, my bookings page, auth context and preloader.

## Browser checks (not part of `npm test`)

Run by hand in headless Chrome against a throwaway in-memory database:

- A 17-step regression of the main flows (register, filter, book, cancel, admin create, edit, add seats, delete).
- axe-core accessibility audit on every page and dialog in light and dark mode: 0 violations.
- Responsive layout: 1 column at 375 px, 2 at 768 px, 3 at 1280 px, 4 at 1536 px, no horizontal scrolling.
- Logged-out booking: Book opens "Sign in to book", then continues to the ticket picker after login.

## Backend coverage

```
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------
All files              |   99.21 |    97.43 |   98.71 |   99.42 |
 src                   |     100 |      100 |     100 |     100 |
  app.ts               |     100 |      100 |     100 |     100 |
 src/config            |     100 |      100 |     100 |     100 |
  env.ts               |     100 |      100 |     100 |     100 |
 src/controllers       |     100 |      100 |     100 |     100 |
  authController.ts    |     100 |      100 |     100 |     100 |
  bookingController.ts |     100 |      100 |     100 |     100 |
  eventController.ts   |     100 |      100 |     100 |     100 |
 src/middleware        |   98.24 |      100 |   91.66 |     100 |
  auth.ts              |   95.83 |      100 |      75 |     100 |
  errorHandler.ts      |     100 |      100 |     100 |     100 |
  validate.ts          |     100 |      100 |     100 |     100 |
 src/models            |     100 |      100 |     100 |     100 |
  Booking.ts           |     100 |      100 |     100 |     100 |
  Event.ts             |     100 |      100 |     100 |     100 |
  User.ts              |     100 |      100 |     100 |     100 |
  toJSON.ts            |     100 |      100 |     100 |     100 |
 src/routes            |     100 |      100 |     100 |     100 |
  authRoutes.ts        |     100 |      100 |     100 |     100 |
  bookingRoutes.ts     |     100 |      100 |     100 |     100 |
  eventRoutes.ts       |     100 |      100 |     100 |     100 |
  healthRoutes.ts      |     100 |      100 |     100 |     100 |
 src/seed              |     100 |      100 |     100 |     100 |
  sampleEvents.ts      |     100 |      100 |     100 |     100 |
  seedDatabase.ts      |     100 |      100 |     100 |     100 |
 src/services          |   98.48 |    96.87 |     100 |   98.26 |
  authService.ts       |   95.83 |     87.5 |     100 |   95.65 | 32
  bookingService.ts    |     100 |      100 |     100 |     100 |
  eventService.ts      |     100 |      100 |     100 |     100 |
  tokenService.ts      |   88.88 |       75 |     100 |   88.88 | 21
 src/utils             |     100 |    88.88 |     100 |     100 |
  AppError.ts          |     100 |    83.33 |     100 |     100 | 21
  escapeRegex.ts       |     100 |      100 |     100 |     100 |
  money.ts             |     100 |      100 |     100 |     100 |
  mongoErrors.ts       |     100 |      100 |     100 |     100 |
 src/validators        |     100 |      100 |     100 |     100 |
  authSchemas.ts       |     100 |      100 |     100 |     100 |
  bookingSchemas.ts    |     100 |      100 |     100 |     100 |
  eventSchemas.ts      |     100 |      100 |     100 |     100 |
  searchSchema.ts      |     100 |      100 |     100 |     100 |
-----------------------|---------|----------|---------|---------|-------------------
```

## Frontend coverage

```
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   80.37 |       75 |   68.68 |   83.13 |
 src               |   66.66 |      100 |   66.66 |   66.66 |
  App.tsx          |   66.66 |      100 |   66.66 |   66.66 | 31
 src/api           |   52.83 |    69.56 |      30 |   61.53 |
  auth.ts          |       0 |      100 |       0 |       0 | 4-8
  bookings.ts      |      20 |      100 |       0 |   33.33 | 5-6
  client.ts        |   83.33 |    68.42 |   85.71 |      85 | 46-48,52
  events.ts        |      25 |    66.66 |   14.28 |      30 | 10-19
 src/components    |   80.42 |    81.25 |   67.74 |   83.05 |
  BookingModal.tsx |   94.11 |       50 |    87.5 |   93.75 | 56
  ...rialMedia.tsx |   76.19 |       80 |   42.85 |      80 | 38,79,103-118
  ...lSections.tsx |      60 |    63.63 |   47.82 |   68.57 | ...43,563-566,663
  Filters.tsx      |   69.23 |    95.83 |      50 |   66.66 | 67,90-114,139-146
  ...BookModal.tsx |   84.61 |       50 |     100 |      88 | 49-51
  Modal.tsx        |   94.87 |    82.75 |     100 |     100 | 37,50,73-78,90
  Navbar.tsx       |   58.06 |    52.94 |   33.33 |   57.14 | 121-229
  Preloader.tsx    |   82.14 |    73.33 |   88.88 |   85.71 | 137-145
  SeatsBar.tsx     |     100 |       75 |     100 |     100 | 15,23
  Toaster.tsx      |       0 |        0 |       0 |       0 | 6-28
 src/context       |   84.84 |    66.66 |      90 |   89.65 |
  AuthContext.tsx  |   85.71 |       75 |   88.88 |      88 | 41-43
  useAuth.ts       |      75 |       50 |     100 |     100 | 6
 src/hooks         |   95.55 |    77.77 |   94.44 |   94.87 |
  ...gMutations.ts |   92.85 |      100 |   88.88 |   92.85 | 27
  ...entFilters.ts |   95.83 |       75 |     100 |      95 | 40
 src/lib           |   80.58 |    70.37 |   76.19 |   84.88 |
  eventRules.ts    |     100 |    93.75 |     100 |     100 | 25
  format.ts        |     100 |       50 |     100 |     100 | 5-33
  queryClient.ts   |       0 |        0 |       0 |       0 | 7-18
  session.ts       |    92.3 |     87.5 |     100 |    90.9 | 20
  theme.ts         |   55.55 |       25 |   66.66 |    62.5 | 7-9
  toast.ts         |   58.33 |       75 |   45.45 |   70.58 | 18-19,37-39
  validation.ts    |     100 |       90 |     100 |     100 | 79
 src/pages         |   84.14 |    64.15 |   72.05 |   83.64 |
  AdminPage.tsx    |   70.58 |    47.82 |      60 |   69.69 | ...67-177,187,201
  EventsPage.tsx   |   78.04 |    69.69 |      60 |   78.04 | ...,71-72,148,196
  LoginPage.tsx    |    93.1 |       65 |     100 |   92.85 | 30,48
  ...kingsPage.tsx |      80 |     87.5 |   71.42 |   77.77 | 32,63
  NotFoundPage.tsx |       0 |      100 |       0 |       0 | 5
  RegisterPage.tsx |   95.83 |    63.63 |     100 |   95.65 | 33,76
 src/routes        |   81.81 |    66.66 |     100 |    87.5 |
  AdminRoute.tsx   |   83.33 |       75 |     100 |     100 | 8
  ...ctedRoute.tsx |      80 |       50 |     100 |      75 | 10
-------------------|---------|----------|---------|---------|-------------------
```
