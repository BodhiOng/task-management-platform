# Task Management Platform Work Order

## Commit 1 — Scaffold project and local services

- Create the Next.js frontend.
- Create the NestJS backend.
- Add PostgreSQL with Docker Compose or local setup instructions.
- Add `.env.example` files.
- Add basic run scripts.
- Add API health endpoint and frontend home page.

## Commit 2 — Add database models and seed data

- Create SQL models for users, tasks, and comments.
- Define user/task/comment relationships.
- Create a PostgreSQL `events` table for website event tracking.
- Add migrations or schema setup.
- Add seed users, roles, tasks, and comments.
- Add useful indexes.

## Commit 3 — Implement authentication and roles

- Add user registration endpoint.
- Add login endpoint.
- Hash passwords securely.
- Generate and validate JWT tokens.
- Add authentication guard.
- Add `admin` and `user` roles.
- Add role guard/decorator.
- Add seeded test credentials.

## Commit 4 — Implement task and comment APIs

- Add task list and detail endpoints.
- Add create, update, and delete/archive task endpoints.
- Add pagination, filtering, search, and sorting.
- Add list and create comment endpoints.
- Validate request DTOs.
- Enforce ownership and admin permissions.
- Add Swagger/OpenAPI documentation.

## Commit 5 — Implement event tracking API

- Add event ingestion endpoint.
- Store events in PostgreSQL.
- Record event name, actor/session, route, metadata, and timestamp.
- Track login, task changes, and comment creation.
- Add admin event list endpoint with pagination and filtering.
- Do not store passwords, tokens, or sensitive data.

## Commit 6 — Build authentication and task UI

- Add login and registration pages.
- Store and send the authentication token.
- Protect authenticated pages.
- Add responsive task list and detail view.
- Add task creation, editing, and deletion/archive controls.
- Add search, filters, sorting, and pagination.\`\`\`
- Add comments list and comment form.
- Add role-aware navigation.

## Commit 7 — Add frontend event tracking and event review

- Create a reusable frontend tracking helper.
- Track login, task changes, and comment creation.
- Add admin-only event review page.
- Show event name, actor, route, timestamp, and metadata.
- Add loading, empty, error, and refresh states.

## Commit 8 — Add tests and finish documentation

- Test registration and login.
- Test authentication and role protection.
- Test task filtering and pagination.
- Test comment creation and event ingestion.
- Add one frontend critical-flow test if time allows.
- Complete README setup, database, seed, API, and test instructions.
- Document design decisions and event verification.
- Run lint, tests, and production builds.

## Time limit

- Commits 1–5: approximately 2 hours.
- Commit 6: approximately 1 hour.
- Commit 7: approximately 20 minutes.
- Commit 8: approximately 40 minutes.
- Keep the remaining time for bug fixing.
- Skip optional features unless the core workflow works.
