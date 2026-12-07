'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, LayoutDashboard, RotateCcw, ShieldCheck, Store } from 'lucide-react';
import { DEMO_USER_IDS } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';

const DEALER_NAV = [
  { href: '/dealer', label: 'Overview' },
  { href: '/dealer/groups', label: 'Group Demand' },
  { href: '/dealer/conversions', label: 'Selections & Sales' },
  { href: '/dealer/onboarding', label: 'Dealership Profile' },
];

const ADMIN_NAV = [
  { href: '/admin', label: 'Analytics' },
  { href: '/admin/verifications', label: 'Verifications' },
  { href: '/admin/catalog', label: 'Cars & Variants' },
  { href: '/admin/groups', label: 'Groups & Offers' },
  { href: '/admin/fees', label: 'Sales & Fees' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { store, supabaseLive } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const users = store.getUsers();

  const isDealerArea = pathname.startsWith('/dealer');
  const isAdminArea = pathname.startsWith('/admin');
  const subNav = isDealerArea ? DEALER_NAV : isAdminArea ? ADMIN_NAV : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
                <Car className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  Group<span className="text-brand-700">Drive</span>
                </span>
                <span className="ml-2 hidden rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 sm:inline-block">
                  Bengaluru Pilot
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-1">
              <Link
                href="/"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  pathname === '/'
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Overview
              </Link>
              <Link
                href="/dealer"
                onClick={() => {
                  if (currentUser.role !== 'dealer') {
                    store.setCurrentUser(DEMO_USER_IDS.DEALER_TRIDENT);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isDealerArea
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Store className="h-4 w-4" />
                Dealer Portal
              </Link>
              <Link
                href="/admin"
                onClick={() => {
                  if (currentUser.role !== 'admin') {
                    store.setCurrentUser(DEMO_USER_IDS.ADMIN);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isAdminArea
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Panel
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold md:inline-flex ${
                supabaseLive
                  ? 'bg-savings-50 text-savings-700'
                  : 'bg-brand-50 text-brand-700'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  supabaseLive ? 'bg-savings-600' : 'bg-brand-600'
                }`}
              />
              {supabaseLive ? 'Supabase Live' : 'Interactive Pilot Store'}
            </span>

            <label className="flex items-center gap-2 text-xs text-slate-500">
              <span className="hidden sm:inline">Acting as:</span>
              <select
                aria-label="Demo Account Switcher"
                value={currentUser.id}
                onChange={(e) => store.setCurrentUser(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-sm focus:border-brand-600 focus:outline-none"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    [{u.role.toUpperCase()}] {u.full_name || u.phone}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => store.resetToSeed()}
              title="Reset demo data"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {subNav.length > 0 ? (
          <div className="border-t border-slate-100 bg-slate-50/80">
            <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
              <LayoutDashboard className="h-4 w-4 shrink-0 text-slate-400" />
              {subNav.map((item) => {
                const active =
                  item.href === '/dealer' || item.href === '/admin'
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
