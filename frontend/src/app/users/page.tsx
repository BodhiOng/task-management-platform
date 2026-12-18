"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '../../components/app-shell';
import { useAuth } from '../../components/auth-provider';
import { apiFetch } from '../../lib/api';
import type { User } from '../../lib/types';

export default function UsersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.replace('/dashboard');
  }, [authLoading, router, user]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    apiFetch<User[]>('/auth/users')
      .then(setUsers)
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Unable to load users'))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user || user.role !== 'admin') {
    return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Checking permissions…</div>;
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">Administration</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">User management</h1>
        <p className="mt-2 text-slate-500">Use these accounts when assigning tasks.</p>
        {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? <p className="p-12 text-center text-slate-500">Loading users…</p> : users.length === 0 ? <p className="p-12 text-center text-slate-500">No users found.</p> : <div className="divide-y divide-slate-100">{users.map((candidate) => <div key={candidate.id} className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-900">{candidate.email}</p><p className="mt-1 font-mono text-xs text-slate-400">{candidate.id}</p></div><span className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${candidate.role === 'admin' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-600'}`}>{candidate.role}</span></div>)}</div>}
        </section>
      </main>
    </AppShell>
  );
}
