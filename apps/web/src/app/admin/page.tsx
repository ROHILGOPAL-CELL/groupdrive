'use client';

import React from 'react';
import Link from 'next/link';
import {
  BadgeIndianRupee,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Users,
} from 'lucide-react';
import { formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { KPICard } from '@/components/UiPrimitives';

export default function AdminOverviewPage() {
  const { store } = useGroupDrive();
  const analytics = store.getAnalytics();
  const pendingDealers = store
    .getDealers()
    .filter((d) => d.verification_status === 'pending');
  const pendingBuyers = store
    .getUsers()
    .filter((u) => u.role === 'buyer' && u.qualification_status === 'pending');

  const funnelSteps = [
    {
      label: 'Qualified Members in Groups',
      count: analytics.total_group_members,
      pct: 100,
      color: 'bg-brand-600',
    },
    {
      label: 'Groups in Offer / Closed Phase',
      count: analytics.offer_phase_groups + analytics.closed_groups,
      pct:
        analytics.groups_formed > 0
          ? Math.round(
              ((analytics.offer_phase_groups + analytics.closed_groups) /
                analytics.groups_formed) *
                100
            )
          : 0,
      color: 'bg-brand-700',
    },
    {
      label: 'Buyer Offer Selections',
      count: analytics.total_selections,
      pct:
        analytics.total_group_members > 0
          ? Math.round(
              (analytics.total_selections / analytics.total_group_members) * 100
            )
          : 0,
      color: 'bg-savings-600',
    },
    {
      label: 'Dealer-Confirmed Completed Sales',
      count: analytics.completed_sales,
      pct: analytics.conversion_rate,
      color: 'bg-savings-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Overview & Marketplace Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time group formation, dealer competition, conversion rate, and
            referral fee tracking.
          </p>
        </div>
        <Link
          href="/admin/groups"
          className="rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          + Create / Manage Groups
        </Link>
      </div>

      {/* Core Analytics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          label="Groups Formed"
          value={analytics.groups_formed}
          subtext={`${analytics.forming_groups} forming • ${analytics.offer_phase_groups} offers live • ${analytics.closed_groups} closed`}
          icon={<Users className="h-5 w-5" />}
        />
        <KPICard
          label="Offers Received"
          value={analytics.offers_received}
          subtext="Active dealer quotations"
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <KPICard
          label="Conversion Rate"
          value={`${analytics.conversion_rate}%`}
          subtext={`${analytics.completed_sales} sales / ${analytics.total_group_members} members`}
          accent="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <KPICard
          label="Referral Fees Owed"
          value={formatINR(analytics.referral_fees_owed)}
          subtext={`${formatINR(analytics.referral_fees_paid)} already paid`}
          accent="amber"
          icon={<BadgeIndianRupee className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Funnel */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">
            Marketplace Conversion Funnel
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Tracks buyer progression from group demand pooling to confirmed sales
          </p>
          <div className="mt-5 space-y-4">
            {funnelSteps.map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700">{step.label}</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {step.count} ({step.pct}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${step.color}`}
                    style={{ width: `${Math.min(100, Math.max(4, step.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Queue */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-brand-700" />
            <h2 className="text-base font-bold text-slate-900">
              Pending Verifications
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="text-2xl font-bold text-amber-800 tabular-nums">
                {pendingDealers.length}
              </div>
              <div className="text-xs font-medium text-amber-900">
                Dealer applications awaiting approval
              </div>
              <Link
                href="/admin/verifications"
                className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
              >
                Review dealers →
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">
                {pendingBuyers.length}
              </div>
              <div className="text-xs font-medium text-slate-600">
                Buyer profiles pending verification
              </div>
              <Link
                href="/admin/verifications"
                className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline"
              >
                Verify buyers →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
