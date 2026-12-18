"use client";

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '../../components/app-shell';
import { useAuth } from '../../components/auth-provider';
import { apiFetch } from '../../lib/api';
import type { EventListResponse, TrackedEventName } from '../../lib/types';

const eventLabels: Record<TrackedEventName, string> = {
  registered: 'Registered',
  logged_in: 'Logged in',
  task_created: 'Task created',
  task_updated: 'Task updated',
  task_archived: 'Task archived',
  comment_created: 'Comment created',
};

export default function EventsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<EventListResponse>({ data: [], meta: { page: 1, limit: 25, total: 0, totalPages: 0 } });
  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.replace('/dashboard');
  }, [authLoading, router, user]);

  const loadEvents = useCallback(async (showRefresh = false) => {
    if (!user || user.role !== 'admin') return;
    if (showRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '25' });
    if (name) params.set('name', name);
    if (from) params.set('from', new Date(from).toISOString());
    if (to) params.set('to', new Date(to).toISOString());
    try { setEvents(await apiFetch<EventListResponse>(`/events?${params.toString()}`)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to load events'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [from, name, page, to, user]);

  useEffect(() => { void loadEvents(); }, [loadEvents]);

  if (authLoading || !user || user.role !== 'admin') return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Checking permissions…</div>;

  return (
    <AppShell>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">Admin audit</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Event activity</h1><p className="mt-2 text-slate-500">Review actions captured by the application.</p></div><button onClick={() => void loadEvents(true)} disabled={refreshing} className="rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold hover:bg-slate-50 disabled:opacity-50">{refreshing ? 'Refreshing…' : 'Refresh events'}</button></div>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]"><select value={name} onChange={(event) => { setName(event.target.value); setPage(1); }} className="rounded-xl border border-slate-300 px-3 py-3"><option value="">All events</option>{Object.entries(eventLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><label className="text-xs font-semibold text-slate-500">From<input type="datetime-local" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1); }} className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900" /></label><label className="text-xs font-semibold text-slate-500">To<input type="datetime-local" value={to} onChange={(event) => { setTo(event.target.value); setPage(1); }} className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900" /></label><button onClick={() => { setName(''); setFrom(''); setTo(''); setPage(1); }} className="rounded-xl border border-slate-300 px-4 py-3 font-semibold hover:bg-slate-50">Reset</button></div></section>
        {error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">{loading ? <p className="p-12 text-center text-slate-500">Loading events…</p> : events.data.length === 0 ? <p className="p-12 text-center text-slate-500">No events match these filters.</p> : <div className="overflow-x-auto"><table className="w-full table-fixed text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="w-[16%] px-5 py-4">Event</th><th className="w-[18%] px-5 py-4">Actor</th><th className="w-[19%] px-5 py-4">Route</th><th className="w-[30%] px-5 py-4">Metadata</th><th className="w-[17%] px-5 py-4">Time</th></tr></thead><tbody className="divide-y divide-slate-100">{events.data.map((event) => <tr key={event.id} className="align-top"><td className="break-words px-5 py-4 font-semibold text-slate-900">{eventLabels[event.name] ?? event.name}</td><td className="break-words px-5 py-4 text-slate-600">{event.user?.email ?? 'Unknown user'}</td><td className="break-all px-5 py-4 text-slate-500">{event.route ?? '—'}</td><td className="break-all px-5 py-4 font-mono text-xs text-slate-500">{JSON.stringify(event.metadata)}</td><td className="whitespace-nowrap px-5 py-4 text-slate-500">{new Date(event.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div>}</section>
        <div className="mt-5 flex items-center justify-end gap-3 text-sm text-slate-500"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40">Previous</button><span>Page {events.meta.page} of {Math.max(events.meta.totalPages, 1)}</span><button disabled={page >= events.meta.totalPages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-40">Next</button></div>
      </main>
    </AppShell>
  );
}
