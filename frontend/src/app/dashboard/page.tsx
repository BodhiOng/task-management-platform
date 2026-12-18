"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '../../components/app-shell';
import { useAuth } from '../../components/auth-provider';
import { apiFetch } from '../../lib/api';
import { trackEvent } from '../../lib/tracking';
import type { Task, TaskListResponse, TaskPriority, TaskStatus, User } from '../../lib/types';

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

const priorityLabels: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskListResponse>({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, router, user]);

  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams({ page: String(page), limit: '10', sortBy, sortOrder });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (priority) params.set('priority', priority);
    setLoading(true);
    apiFetch<TaskListResponse>(`/tasks?${params.toString()}`)
      .then(setTasks)
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Unable to load tasks'))
      .finally(() => setLoading(false));
  }, [page, priority, refreshKey, search, sortBy, sortOrder, status, user]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    apiFetch<User[]>('/auth/users').then(setUsers).catch(() => setUsers([]));
  }, [user]);

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading workspace…</div>;
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">Workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Your tasks</h1>
            <p className="mt-2 text-slate-500">Keep the important work moving forward.</p>
          </div>
          <button onClick={() => setShowCreate((value) => !value)} className="rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800">
            {showCreate ? 'Close form' : '+ New task'}
          </button>
        </div>

        {showCreate && <CreateTaskForm currentUser={user} users={users} onCreated={() => { setShowCreate(false); setPage(1); setRefreshKey((value) => value + 1); }} />}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <input value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search tasks…" className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500" />
            <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="rounded-xl border border-slate-300 px-3 py-3">
              <option value="">All statuses</option><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option>
            </select>
            <select value={priority} onChange={(event) => { setPage(1); setPriority(event.target.value); }} className="rounded-xl border border-slate-300 px-3 py-3">
              <option value="">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
            <select value={`${sortBy}:${sortOrder}`} onChange={(event) => { const [nextSort, nextOrder] = event.target.value.split(':'); setSortBy(nextSort); setSortOrder(nextOrder); }} className="rounded-xl border border-slate-300 px-3 py-3">
              <option value="createdAt:DESC">Newest</option><option value="createdAt:ASC">Oldest</option><option value="title:ASC">Title A–Z</option><option value="priority:DESC">Priority</option>
            </select>
            <button onClick={() => { setSearch(''); setStatus(''); setPriority(''); setPage(1); }} className="rounded-xl border border-slate-300 px-4 py-3 font-semibold hover:bg-slate-50">Reset</button>
          </div>
        </section>

        {error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <section className="mt-5 space-y-3">
          {loading ? <p className="py-10 text-center text-slate-500">Loading tasks…</p> : tasks.data.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">No tasks match your filters.</p> : tasks.data.map((task) => <TaskCard key={task.id} task={task} />)}
        </section>
        <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
          <span>{tasks.meta.total} task{tasks.meta.total === 1 ? '' : 's'}</span>
          <div className="flex items-center gap-3">
            <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40">Previous</button>
            <span>Page {tasks.meta.page} of {Math.max(tasks.meta.totalPages, 1)}</span>
            <button disabled={page >= tasks.meta.totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40">Next</button>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

function TaskCard({ task }: { task: Task }) {
  return (
    <Link href={`/dashboard/tasks/${task.id}`} className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div><h2 className="font-semibold text-slate-900">{task.title}</h2><p className="mt-1 line-clamp-2 text-sm text-slate-500">{task.description || 'No description provided.'}</p></div>
        <div className="flex shrink-0 gap-2 text-xs font-semibold"><span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{statusLabels[task.status]}</span><span className="rounded-full bg-cyan-50 px-3 py-1 text-cyan-700">{priorityLabels[task.priority]}</span></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400"><span>Created by {task.creator?.email ?? 'unknown'}</span>{task.assignee && <span>Assigned to {task.assignee.email}</span>}</div>
    </Link>
  );
}

function CreateTaskForm({ currentUser, users, onCreated }: { currentUser: User; users: User[]; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError('');
    try { const task = await apiFetch<Task>('/tasks', { method: 'POST', body: JSON.stringify({ title, description, priority, assigneeId: assigneeId || undefined }) }); void trackEvent('task_created', { taskId: task.id }); setTitle(''); setDescription(''); setAssigneeId(''); onCreated(); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to create task'); }
    finally { setSaving(false); }
  }

  const assigneeOptions = currentUser.role === 'admin'
    ? users
    : [{ ...currentUser, role: 'user' as const }];

  return <form onSubmit={submit} className="mt-6 rounded-2xl border border-cyan-200 bg-cyan-50 p-5"><h2 className="font-semibold">Create task</h2><div className="mt-4 grid gap-3 md:grid-cols-2"><input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task title" className="rounded-xl border border-slate-300 bg-white px-4 py-3" /><select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="rounded-xl border border-slate-300 bg-white px-4 py-3" ><option value="low">Low priority</option><option value="medium">Medium priority</option><option value="high">High priority</option></select><select value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)} className="rounded-xl border border-slate-300 bg-white px-4 py-3 md:col-span-2"><option value="">Unassigned</option>{assigneeOptions.map((candidate) => <option key={candidate.id} value={candidate.id}>{currentUser.role === 'admin' ? `${candidate.email} (${candidate.role})` : 'Assign to me'}</option>)}</select><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description (optional)" rows={3} className="rounded-xl border border-slate-300 bg-white px-4 py-3 md:col-span-2" /></div>{error && <p className="mt-3 text-sm text-red-700">{error}</p>}<button disabled={saving} className="mt-4 rounded-xl bg-cyan-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{saving ? 'Creating…' : 'Create task'}</button></form>;
}
