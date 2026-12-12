# AI usage log

Running log that feeds the README's "My AI Usage" section.

| Phase | Tool | AI assistance | My role |
|-------|------|---------------|---------|
| 1. Setup | Claude Code (Claude Opus 5.5) | Generated backend and frontend scaffolding and tool config. | Chose the stack (Express/TS/Jest, React/Vite/Tailwind/Vitest) and approved pinning TS 6.0 for compatibility; checked both projects installed and ran. |
| 2. Foundation | Claude Code (Claude Opus 5.5) | Drafted tests and code for health route, error handler, env loader and app setup; helped diagnose the `npm run dev` failure. | Set the TDD workflow (failing tests first); reviewed the error-handling and config structure before moving on. |
| 3. Auth | Claude Code (Claude Opus 5.5) | Drafted auth tests and implementation (model, schemas, services, middleware, routes); helped debug the Jest + MongoDB handshake issue. | Defined the auth requirements (register/login, user vs admin roles); reproduced the test failure locally and confirmed the fix. |
| 4. Events | Claude Code (Claude Opus 5.5) | Drafted event CRUD tests and implementation, including transactional delete. | Specified the rules for unique event codes and deleting events that have bookings; reviewed the specs against the assessment brief. |
| 5. Search | Claude Code (Claude Opus 5.5) | Drafted filter tests and the query builder with regex escaping. | Listed the filters required by the brief; checked edge cases (combined filters, invalid ranges) were covered. |
| 6. Bookings | Claude Code (Claude Opus 5.5) | Drafted booking/cancel tests (incl. concurrency) and the transactional service. | Required concurrency tests for overbooking and double-cancel; reviewed the transaction logic and the repeated test runs for flakiness. |
| 7. Seed | Claude Code (Claude Opus 5.5) | Drafted seed tests, seed module and sample events. | Set the seed requirements (admin login, every category, past and sold-out events, idempotent); ran the seed CLI to check it. |
| 8a. Capacity | Claude Code (Claude Opus 5.5) | Flagged that a "% seats left" bar needs a capacity field; implemented `totalSeats` after my decision. | Decided to add `totalSeats` to the model rather than drop the feature. |
| 8b. Frontend | Claude Code (Claude Opus 5.5) | Drafted RTL tests and the UI (API layer, auth, guards, pages, modal, admin panel); ran a headless-browser walkthrough. | Defined the pages and user flows; reviewed the walkthrough screenshots and signed off on the favicon and seed-time fixes. |
| 9. Polish | Claude Code (Claude Opus 5.5) | Added regression tests, dark mode and axe-core checks; fixed contrast and heading issues. | Asked for dark mode and an accessibility pass; reviewed the axe-core results and confirmed the admin-table regression was fixed. |
| 10. Delivery | Claude Code (Claude Opus 5.5) | Captured screenshots, coverage and test report; drafted the README; ran a clean-install check. | Reviewed and edited the README and test report; did the final check before submission. |
