CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (id, email, password_hash, role)
VALUES
  ('550e8400-e29b-41d4-a716-446655440000', 'admin@example.com', crypt('Admin123!', gen_salt('bf')), 'admin'),
  ('550e8400-e29b-41d4-a716-446655440001', 'user@example.com', crypt('User123!', gen_salt('bf')), 'user')
ON CONFLICT (email) DO NOTHING;

INSERT INTO tasks (id, title, description, status, priority, created_by_id, assignee_id)
SELECT seed_task.id,
       seed_task.title,
       seed_task.description,
       seed_task.status::task_status,
       seed_task.priority::task_priority,
       creator.id,
       assignee.id
FROM (VALUES
  ('650e8400-e29b-41d4-a716-446655440000'::uuid, 'Set up project database', 'Create the PostgreSQL schema and seed data.', 'done', 'high', 'admin@example.com', 'user@example.com'),
  ('650e8400-e29b-41d4-a716-446655440001'::uuid, 'Build task list screen', 'Implement filtering, sorting, and pagination in the frontend.', 'in_progress', 'medium', 'admin@example.com', 'user@example.com'),
  ('650e8400-e29b-41d4-a716-446655440002'::uuid, 'Review API documentation', 'Check the documented endpoints before the next release.', 'todo', 'low', 'user@example.com', NULL)
) AS seed_task(id, title, description, status, priority, creator_email, assignee_email)
JOIN users creator ON creator.email = seed_task.creator_email
LEFT JOIN users assignee ON assignee.email = seed_task.assignee_email
ON CONFLICT (id) DO NOTHING;

INSERT INTO comments (id, body, task_id, author_id)
SELECT seed_comment.id,
       seed_comment.body,
       task.id,
       author.id
FROM (VALUES
  ('750e8400-e29b-41d4-a716-446655440000'::uuid, 'The database container and initial schema are ready.', '650e8400-e29b-41d4-a716-446655440000'::uuid, 'admin@example.com'),
  ('750e8400-e29b-41d4-a716-446655440001'::uuid, 'I will add the mobile layout after the first desktop version.', '650e8400-e29b-41d4-a716-446655440001'::uuid, 'user@example.com')
) AS seed_comment(id, body, task_id, author_email)
JOIN tasks task ON task.id = seed_comment.task_id
JOIN users author ON author.email = seed_comment.author_email
ON CONFLICT (id) DO NOTHING;
