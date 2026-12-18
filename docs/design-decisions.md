# Design Decisions and Trade-offs

## PostgreSQL for all application data

PostgreSQL stores users, tasks, comments, and website events. This keeps the assessment easy to run locally and provides foreign keys, transactions, indexes, and JSONB metadata in one database. Events use a separate table because they still need relational actor references and administrative filtering.

## TypeORM entities plus SQL setup scripts

The NestJS backend uses TypeORM entities for application access. The repository also contains explicit SQL schema scripts so a reviewer can create the database without relying on ORM synchronization. `synchronize` is disabled; schema changes are applied through the scripts in `database/schema/`.

## JWT authentication and roles

Registration and login return short-lived JWT access tokens. The API validates the token in `JwtAuthGuard`, then `RolesGuard` enforces `admin` and `user` permissions. The frontend stores the token in browser `localStorage` for this time-limited assessment; a production system should prefer secure, httpOnly cookies or an external identity provider.

## Task ownership and archiving

Task creators and assignees can manage their tasks. Admins can manage all tasks. Delete is implemented as an archive operation using `archived_at`, preserving the record and its audit history while excluding archived tasks from normal lists.

## Event tracking

The backend tracks authentication, task, and comment actions. The frontend also sends client-originated events through a reusable helper so the event review screen can verify browser activity. Frontend tracking is best effort and cannot interrupt the primary action if the event request fails.

Event metadata is sanitized recursively. Keys such as `password`, `token`, `authorization`, `cookie`, and `secret` are removed, and metadata depth/size is bounded. The actor is taken from the verified JWT rather than accepted from the browser payload.

## Verification approach

The event review endpoint is admin-only and supports pagination, event-name filtering, and date filtering. The manual verification path is:

1. Log in as the seeded admin.
2. Create or update a task and add a comment.
3. Open `/events` in the frontend or call `GET /events` with the admin bearer token.
4. Confirm the event name, actor, route, metadata, and timestamp.
5. Filter or refresh the list to confirm query behavior.
6. Attempt the same endpoint as the seeded normal user and confirm access is denied.

## Time-box trade-offs

- Role modeling is limited to `admin` and `user`.
- Task deletion is archive-only rather than a full recovery workflow.
- No background event queue is used; event writes are synchronous best-effort requests.
- Frontend testing is limited to lint/build checks until a UI test runner is added.
- Caching, realtime updates, notifications, file uploads, and deployment automation are intentionally out of scope.
