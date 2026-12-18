export type UserRole = 'admin' | 'user';

export type User = {
  id: string;
  email: string;
  role: UserRole;
};

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  creator?: User;
  assignee?: User | null;
};

export type Comment = {
  id: string;
  body: string;
  createdAt: string;
  author: User;
};

export type AuthResponse = {
  accessToken: string;
  user: User;
};

export type TaskListResponse = {
  data: Task[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type TrackedEventName =
  | 'registered'
  | 'logged_in'
  | 'task_created'
  | 'task_updated'
  | 'task_archived'
  | 'comment_created';

export type TrackedEvent = {
  id: string;
  name: TrackedEventName;
  sessionId: string | null;
  route: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  user: User | null;
};

export type EventListResponse = {
  data: TrackedEvent[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
