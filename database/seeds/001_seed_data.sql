CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (id, email, password_hash, role)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@example.com', crypt('Admin123!', gen_salt('bf')), 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'user@example.com', crypt('User123!', gen_salt('bf')), 'user')
ON CONFLICT (email) DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, created_by_id, assignee_id)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'Set up project database', 'Create the PostgreSQL schema and seed data.', 'done', 'high', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000002', 'Build task list screen', 'Implement filtering, sorting, and pagination in the frontend.', 'in_progress', 'medium', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000003', 'Review API documentation', 'Check the documented endpoints before the next release.', 'todo', 'low', '00000000-0000-0000-0000-000000000002', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, body, task_id, author_id)
VALUES
  ('20000000-0000-0000-0000-000000000001', 'The database container and initial schema are ready.', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', 'I will add the mobile layout after the first desktop version.', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;
