"use client";

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AppShell } from '../../../../components/app-shell';
import { useAuth } from '../../../../components/auth-provider';
import { apiFetch } from '../../../../lib/api';
import { trackEvent } from '../../../../lib/tracking';
import type { Comment, Task, TaskPriority, TaskStatus, User } from '../../../../lib/types';

export default function TaskDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
          Loading task…
        </div>
      }
    >
      <TaskDetailPageContent />
    </Suspense>
  );
}

function TaskDetailPageContent() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, router, user]);

  useEffect(() => {
    if (!user || !params.id) return;
    const usersRequest = user.role === 'admin' ? apiFetch<User[]>('/auth/users') : Promise.resolve([] as User[]);
    Promise.all([
      apiFetch<Task>(`/tasks/${params.id}`),
      apiFetch<Comment[]>(`/tasks/${params.id}/comments`),
      usersRequest,
    ])
      .then(([loadedTask, loadedComments, loadedUsers]) => { setTask(loadedTask); setComments(loadedComments); setUsers(loadedUsers); })
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Unable to load task'))
      .finally(() => setLoading(false));
  }, [params.id, user]);

  if (authLoading || !user || loading) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading task…</div>;
  if (!task) return <AppShell><main className="mx-auto max-w-3xl px-5 py-12"><p className="rounded-xl bg-red-50 p-4 text-red-700">{error || 'Task not found'}</p><Link href="/dashboard" className="mt-5 inline-block font-semibold text-cyan-700">← Back to tasks</Link></main></AppShell>;

  const canManage = user.role === 'admin' || task.creator?.id === user.id || task.assignee?.id === user.id;

  async function saveTask(values: { title: string; description: string; status: TaskStatus; priority: TaskPriority; assigneeId?: string | null }) {
    setSaving(true); setError('');
    try { const updated = await apiFetch<Task>(`/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify(values) }); void trackEvent('task_updated', { taskId: task.id, fields: Object.keys(values) }); setTask(updated); setEditing(false); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to update task'); }
    finally { setSaving(false); }
  }

  async function archiveTask() {
    if (!window.confirm('Archive this task?')) return;
    setSaving(true);
    try { await apiFetch(`/tasks/${task.id}`, { method: 'DELETE' }); void trackEvent('task_archived', { taskId: task.id }); router.replace('/dashboard'); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to archive task'); setSaving(false); }
  }

  async function addComment(event: FormEvent) {
    event.preventDefault();
    if (!commentBody.trim()) return;
    try { const comment = await apiFetch<Comment>(`/tasks/${task.id}/comments`, { method: 'POST', body: JSON.stringify({ body: commentBody }) }); void trackEvent('comment_created', { taskId: task.id, commentId: comment.id }); setComments((current) => [...current, comment]); setCommentBody(''); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to add comment'); }
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <Link href="/dashboard" className="text-sm font-semibold text-cyan-700">← Back to tasks</Link>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {editing ? <EditTaskForm task={task} currentUser={user} users={users} saving={saving} onCancel={() => setEditing(false)} onSave={saveTask} /> : <>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Task detail</p><h1 className="mt-2 text-3xl font-bold">{task.title}</h1></div><div className="flex gap-2"><span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">{task.status.replace('_', ' ')}</span><span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">{task.priority}</span></div></div>
              <p className="mt-6 whitespace-pre-wrap leading-7 text-slate-600">{task.description || 'No description provided.'}</p>
              {canManage && <div className="mt-8 flex flex-wrap gap-3"><button onClick={() => setEditing(true)} className="rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white hover:bg-slate-800">Edit task</button><button onClick={archiveTask} disabled={saving} className="rounded-xl border border-red-200 px-4 py-3 font-semibold text-red-700 hover:bg-red-50">Archive task</button></div>}
            </>}
            {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </section>
          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-semibold">Ownership</h2><dl className="mt-5 space-y-4 text-sm"><div><dt className="text-slate-400">Created by</dt><dd className="mt-1 font-medium">{task.creator?.email ?? 'Unknown'}</dd></div><div><dt className="text-slate-400">Assigned to</dt><dd className="mt-1 font-medium">{task.assignee?.email ?? 'Unassigned'}</dd></div><div><dt className="text-slate-400">Last updated</dt><dd className="mt-1 font-medium">{new Date(task.updatedAt).toLocaleString()}</dd></div></dl></aside>
        </div>
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-xl font-bold">Comments <span className="text-slate-400">({comments.length})</span></h2><div className="mt-5 space-y-4">{comments.length === 0 ? <p className="text-slate-500">No comments yet.</p> : comments.map((comment) => <article key={comment.id} className="rounded-xl bg-slate-50 p-4"><div className="flex justify-between gap-4 text-sm"><span className="font-semibold">{comment.author.email}</span><time className="text-slate-400">{new Date(comment.createdAt).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap text-slate-600">{comment.body}</p></article>)}</div><form onSubmit={addComment} className="mt-6"><textarea required value={commentBody} onChange={(event) => setCommentBody(event.target.value)} rows={3} placeholder="Add a comment…" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500" /><button className="mt-3 rounded-xl bg-cyan-700 px-4 py-3 font-semibold text-white hover:bg-cyan-800">Add comment</button></form></section>
      </main>
    </AppShell>
  );
}

function EditTaskForm({ task, currentUser, users, saving, onCancel, onSave }: { task: Task; currentUser: User; users: User[]; saving: boolean; onCancel: () => void; onSave: (values: { title: string; description: string; status: TaskStatus; priority: TaskPriority; assigneeId?: string | null }) => void }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [assigneeId, setAssigneeId] = useState(task.assignee?.id ?? '');
  const canEditAssignee = currentUser.role === 'admin' || !task.assignee || task.assignee.id === currentUser.id;
  const assigneeOptions = currentUser.role === 'admin'
    ? users
    : [{ ...currentUser, role: 'user' as const }];
  return <form onSubmit={(event) => { event.preventDefault(); onSave({ title, description, status, priority, ...(canEditAssignee ? { assigneeId: assigneeId || null } : {}) }); }}><p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">Edit task</p><input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-3 text-2xl font-bold" /><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3" /><div className="mt-4 grid gap-3 sm:grid-cols-2"><select value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)} className="rounded-xl border border-slate-300 px-4 py-3"><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option></select><select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="rounded-xl border border-slate-300 px-4 py-3"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>{canEditAssignee && <select value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)} className="rounded-xl border border-slate-300 px-4 py-3 sm:col-span-2"><option value="">Unassigned</option>{assigneeOptions.map((candidate) => <option key={candidate.id} value={candidate.id}>{currentUser.role === 'admin' ? `${candidate.email} (${candidate.role})` : 'Assign to me'}</option>)}</select>}</div><div className="mt-5 flex gap-3"><button disabled={saving} className="rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button><button type="button" onClick={onCancel} className="rounded-xl border border-slate-300 px-4 py-3 font-semibold">Cancel</button></div></form>;
}
