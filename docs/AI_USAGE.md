# AI usage log

Running log that feeds the README's "My AI Usage" section.

| Phase | Tool | What AI did | What I checked / changed |
|-------|------|-------------|--------------------------|
| 1. Setup | Claude Code (Claude Opus 5.5) | Scaffolded backend (TS, Jest, ESLint, Prettier) and frontend (Vite, React, Tailwind, Vitest); pinned TS 6.0 for tool compatibility. | _fill in_ |
| 2. Foundation | Claude Code (Claude Opus 5.5) | Wrote failing tests for health route, error handler and env loader, then env/db config, AppError, errorHandler, app.ts/server.ts. Diagnosed `npm run dev` failing because `src/server.ts` did not exist yet. | _fill in_ |
| 3. Auth | Claude Code (Claude Opus 5.5) | Wrote failing register/login and requireAuth/requireAdmin specs, test DB helper and factories, then the User model, zod schemas, token/auth services, middleware and routes. Debugged the Jest + MongoDB driver handshake failure down to dynamic `import('os')`. | _fill in_ |
| 4. Events | Claude Code (Claude Opus 5.5) | Wrote failing CRUD/unique-code/delete-with-bookings specs and factories, then the Event and Booking models, zod schemas, event service (transactional delete), controller and routes. | _fill in_ |
| 5. Search | Claude Code (Claude Opus 5.5) | Wrote failing specs for each filter, combined filters, regex escaping and invalid ranges, then escapeRegex, the query schema, validateQuery and the search query builder. | _fill in_ |
| 6. Bookings | Claude Code (Claude Opus 5.5) | Wrote failing specs for booking (invalid counts leave seats unchanged), price snapshot, 2- and 12-way concurrency, add seats, my bookings and cancel (incl. parallel double-cancel), then the transactional booking/cancel service, schemas, controller and routes. Re-ran the concurrency tests 5× to check for flakiness. | _fill in_ |
| 7. Seed | Claude Code (Claude Opus 5.5) | Wrote failing seed specs (admin can log in, all categories, one past + one sold-out event, idempotent, never overwrites live seats), then the seed module, 12 sample events and the CLI script; verified the CLI twice against a throwaway in-memory DB. | _fill in_ |
| 8a. Capacity | Claude Code (Claude Opus 5.5) | Flagged that a "% seats left" bar needs a capacity the spec model lacks; after my decision, wrote failing totalSeats specs then the model/schema/service/seed changes. | _fill in_ |
| 8b. Frontend | Claude Code (Claude Opus 5.5) | Wrote failing RTL specs (Book button labels, booking modal limits/total, Cancel visibility, admin link/route guards), then the API layer, AuthContext, guards, pages, modal, filters and admin panel. Drove a 17-step headless-Chrome run against a throwaway seeded stack and reviewed screenshots; fixed a missing favicon and seed times found that way. | _fill in_ |
