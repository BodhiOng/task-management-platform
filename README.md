# Task Management Platform

A full-stack task management platform built with Next.js, NestJS, and PostgreSQL. It includes JWT authentication, admin/user roles, task workflows, comments, and website event tracking.

## Project structure

- `frontend/` — Next.js App Router application.
- `backend/` — NestJS REST API.
- `database/schema/` — PostgreSQL schema setup scripts.
- `database/seeds/` — repeatable local seed data.
- `docs/uml/` — Mermaid database UML diagram.
- `docs/design-decisions.md` — architecture decisions, trade-offs, and event verification.

## Prerequisites

- Windows with WSL 2 and Ubuntu recommended.
- Docker Desktop running with WSL integration enabled.
- Node.js and npm available inside WSL.
- Git.

Docker is used only for PostgreSQL. No pgAdmin is required.

## Setup with WSL

From the repository root:

```bash
cd /mnt/c/Projects/task-management-platform

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

cd backend
npm install --legacy-peer-deps

cd ../frontend
npm install

cd ..
docker compose up -d postgres
npm run db:migrate
npm run db:seed
```

The backend install uses `--legacy-peer-deps` if npm's dependency resolver reports the `edgesOut` error.

Check PostgreSQL status:

```bash
docker compose ps
```

## Environment variables

Backend values are documented in [backend/.env.example](backend/.env.example):

- `PORT` — API port, default `3001`.
- `DATABASE_URL` — PostgreSQL connection string; Docker exposes PostgreSQL on host port `5433`.
- `JWT_SECRET` — secret used to sign JWTs; replace the development value locally.
- `FRONTEND_URL` — frontend origin used by CORS.

Frontend values are documented in [frontend/.env.example](frontend/.env.example):

- `NEXT_PUBLIC_API_URL` — NestJS API URL, default `http://localhost:3001`.

## Run the applications

Start the backend in one WSL terminal:

```bash
cd /mnt/c/Projects/task-management-platform
npm run dev:backend
```

Start the frontend in another WSL terminal:

```bash
cd /mnt/c/Projects/task-management-platform
npm run dev:frontend
```

Open:

- Frontend: <http://localhost:3000>
- API health: <http://localhost:3001/health>
- Swagger/OpenAPI: <http://localhost:3001/docs>

## Seed accounts

The seed script creates:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin123!` |
| User | `user@example.com` | `User123!` |

Do not use these credentials outside local development.

## Database commands

Run from the repository root:

```bash
npm run db:up
npm run db:migrate
npm run db:seed
npm run db:down
```

The schema scripts create users, tasks, comments, and events, including foreign keys and query indexes. The seed script is safe to run repeatedly because it uses conflict-safe inserts.

## API overview

All routes below use the API base URL `http://localhost:3001`.

### Authentication

- `POST /auth/register` — create a normal user and return a JWT.
- `POST /auth/login` — authenticate and return a JWT.
- `GET /auth/me` — return the authenticated user.
- `GET /auth/admin-check` — verify admin-only access.

### Tasks and comments

All task routes require `Authorization: Bearer <token>`.

- `GET /tasks` — list tasks with `page`, `limit`, `status`, `priority`, `search`, `sortBy`, and `sortOrder` query parameters.
- `GET /tasks/:id` — get a task detail.
- `POST /tasks` — create a task.
- `PATCH /tasks/:id` — update an owned/assigned task or any task as admin.
- `DELETE /tasks/:id` — archive an owned/assigned task or any task as admin.
- `GET /tasks/:taskId/comments` — list task comments.
- `POST /tasks/:taskId/comments` — add a comment.

### Events

- `POST /events` — authenticated event ingestion endpoint.
- `GET /events` — admin-only event list with pagination and name/date filters.

Events record the event name, actor, optional session ID, route, safe metadata, and timestamp. Passwords, tokens, cookies, authorization headers, and secrets are filtered before metadata is stored.

## Testing and checks

Install dependencies first, then run:

```bash
cd /mnt/c/Projects/task-management-platform
npm test --prefix backend
npm run test:e2e --prefix backend
npm run lint --prefix frontend
npm run build:backend
npm run build:frontend
```

The backend unit tests cover registration/login, JWT authentication, role protection, task filtering/pagination, task ownership, comment creation, and event metadata sanitization. The e2e tests require PostgreSQL to be running and migrated. A dedicated frontend test runner is not configured; use the frontend lint/build checks and the manual workflow below.

## Manual event verification

1. Start PostgreSQL, run migrations and seed data.
2. Start the backend and frontend.
3. Sign in using `admin@example.com` / `Admin123!`.
4. Create or update a task and add a comment.
5. Open **Event audit** in the admin navigation.
6. Confirm the event list shows the event name, actor email, route, metadata, and timestamp.
7. Filter by event name or date range and use **Refresh events**.
8. Sign in as `user@example.com` and confirm the event audit page is not accessible.

## Additional documentation

- [Design decisions and event verification](docs/design-decisions.md)
- [Database UML](docs/uml/task-management-database.md)
