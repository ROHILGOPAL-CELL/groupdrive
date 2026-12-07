'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Store,
  Users,
} from 'lucide-react';
import { DEMO_USER_IDS, formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { GroupStatusBadge, KPICard, ProgressBar } from '@/components/UiPrimitives';

export default function HomePage() {
  const { store } = useGroupDrive();
  const analytics = store.getAnalytics();
  const groups = store.getGroupsWithDetails().slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-700 via-brand-700 to-brand-800 p-7 text-white shadow-md sm:p-10">
        <div className="grid gap-8 lg:grid-cols-3 lg:items-center">
          <div className="space-y-4 lg:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-blue-50">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              Collective Bargaining for Car Buyers — Bengaluru Pilot
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              20 Buyers. One Model. Dealerships Compete for Your Group.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
              GroupDrive aggregates qualified car buyers into batches of 20. Once a
              group hits its target or deadline, authorised dealerships compete with
              transparent, itemized on-road quotations.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dealer"
                onClick={() => store.setCurrentUser(DEMO_USER_IDS.DEALER_TRIDENT)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 shadow-sm hover:bg-blue-50"
              >
                <Store className="h-4 w-4" />
                Open Dealer Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                onClick={() => store.setCurrentUser(DEMO_USER_IDS.ADMIN)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
              >
                <ShieldCheck className="h-4 w-4" />
                Open Admin Panel
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Smartphone className="h-4 w-4 text-emerald-300" />
              Buyer Mobile App (Expo)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-blue-100">
              Buyers browse active groups, join with phone OTP qualification,
              compare itemized dealer quotes side-by-side, and unlock dealership
              connection codes in <code className="rounded bg-black/20 px-1">apps/mobile</code>.
            </p>
            <div className="mt-4 rounded-lg bg-slate-900/40 p-3 font-mono text-[11px] text-blue-100">
              pnpm dev:mobile
            </div>
          </div>
        </div>
      </section>

      {/* Live Analytics Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          label="Groups Formed"
          value={analytics.groups_formed}
          subtext={`${analytics.offer_phase_groups} live in offer phase`}
          icon={<Users className="h-5 w-5" />}
        />
        <KPICard
          label="Offers Received"
          value={analytics.offers_received}
          subtext="Active dealer quotations"
          icon={<BadgePercent className="h-5 w-5" />}
        />
        <KPICard
          label="Conversion Rate"
          value={`${analytics.conversion_rate}%`}
          subtext={`${analytics.completed_sales} confirmed sales`}
          accent="green"
        />
        <KPICard
          label="Referral Fees Owed"
          value={formatINR(analytics.referral_fees_owed)}
          subtext={`${formatINR(analytics.referral_fees_paid)} settled`}
          accent="amber"
        />
      </section>

      {/* Active Pilot Groups Snapshot */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Active Pilot Groups</h2>
            <p className="text-sm text-slate-500">
              Live demand batches across Bengaluru dealerships
            </p>
          </div>
          <Link
            href="/admin/groups"
            onClick={() => store.setCurrentUser(DEMO_USER_IDS.ADMIN)}
            className="text-sm font-semibold text-brand-700 hover:underline"
          >
            Manage all groups →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                    {group.car.brand} • {group.city}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">
                    {group.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {group.variant.name} ({group.variant.fuel_type} •{' '}
                    {group.variant.transmission})
                  </p>
                </div>
                <GroupStatusBadge status={group.status} />
              </div>

              <div className="mt-4">
                <ProgressBar
                  current={group.current_members}
                  target={group.target_members}
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span>
                  Base Ex-Showroom:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatINR(group.variant.base_ex_showroom)}
                  </strong>
                </span>
                {group.best_on_road_price ? (
                  <span className="font-semibold text-savings-700 tabular-nums">
                    Best On-Road: {formatINR(group.best_on_road_price)}
                  </span>
                ) : (
                  <span>{group.active_quotes_count} active quotes</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
