"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from './auth-provider';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/dashboard" className="font-bold tracking-tight text-slate-900">
            Taskflow
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            {user && <span className="hidden text-slate-500 sm:inline">{user.email}</span>}
            {user?.role === 'admin' && <>
              <span className="rounded-full bg-violet-100 px-3 py-1 font-semibold text-violet-700">Admin</span>
              <Link href="/users" className="rounded-lg border border-violet-200 px-3 py-2 font-semibold text-violet-700 hover:bg-violet-50">Users</Link>
              <Link href="/events" className="rounded-lg border border-violet-200 px-3 py-2 font-semibold text-violet-700 hover:bg-violet-50">Event audit</Link>
            </>}
            <button
              type="button"
              onClick={() => {
                logout();
                router.replace('/login');
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
