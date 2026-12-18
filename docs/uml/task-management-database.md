# Task Management Database UML

```mermaid
erDiagram
    USERS ||--o{ TASKS : creates
    USERS ||--o{ TASKS : "is assigned"
    USERS ||--o{ COMMENTS : writes
    TASKS ||--o{ COMMENTS : contains

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        enum role
        timestamptz created_at
        timestamptz updated_at
    }

    TASKS {
        uuid id PK
        varchar title
        text description
        enum status
        enum priority
        uuid created_by_id FK
        uuid assignee_id FK "nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    COMMENTS {
        uuid id PK
        text body
        uuid task_id FK
        uuid author_id FK
        timestamptz created_at
        timestamptz updated_at
    }
```

## Relationships

- One user can create many tasks.
- One user can be assigned many tasks; a task can have zero or one assignee.
- One task can have many comments.
- One user can write many comments.
- Deleting a task deletes its comments.
- Removing an assignee keeps the task and sets `assignee_id` to `NULL`.
