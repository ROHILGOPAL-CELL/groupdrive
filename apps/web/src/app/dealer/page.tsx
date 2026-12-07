'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  ClipboardList,
  Users,
} from 'lucide-react';
import { formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import {
  GroupStatusBadge,
  KPICard,
  ProgressBar,
  VerificationBadge,
} from '@/components/UiPrimitives';

export default function DealerOverviewPage() {
  const { store } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const dealer = store.getDealerByUserId(currentUser.id);

  if (!dealer) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          Dealer Profile Not Found for Current Account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Switch to a Dealer account in the top-right selector, or complete
          dealership onboarding to view group demand.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/dealer/onboarding"
            className="rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            Start Dealer Onboarding
          </Link>
        </div>
      </div>
    );
  }

  const groups = store.getGroupsForDealer(dealer.id);
  const selections = store.getDealerSelections(dealer.id);
  const completedSales = selections.filter((s) => s.sale?.status === 'completed');
  const activeQuotes = groups.filter((g) =>
    Boolean(store.getDealerActiveQuotation(g.id, dealer.id))
  );
  const feesOwed = store
    .getSalesWithDetails()
    .filter(
      (item) =>
        item.sale.dealer_id === dealer.id &&
        item.referralFee &&
        item.referralFee.status !== 'paid'
    )
    .reduce((sum, item) => sum + (item.referralFee?.fee_amount ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">
              {dealer.dealership_name}
            </h1>
            <VerificationBadge status={dealer.verification_status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Authorised {dealer.brand} Dealer • {dealer.city} • Agreement:{' '}
            {dealer.referral_fee_type === 'flat'
              ? `${formatINR(dealer.referral_fee_value)} / sale`
              : `${dealer.referral_fee_value}% of sale price`}
          </p>
        </div>

        <Link
          href="/dealer/groups"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          View Group Demand
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Verification Gate Alert */}
      {dealer.verification_status !== 'approved' ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-sm">
            <p className="font-semibold">
              Dealership Verification {dealer.verification_status.toUpperCase()}
            </p>
            <p className="mt-0.5 text-amber-800">
              An admin must approve your dealership in the Admin Panel before you can
              submit quotations to live groups.
            </p>
          </div>
        </div>
      ) : null}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          label="Matching Groups"
          value={groups.length}
          subtext={`${groups.filter((g) => g.status === 'offer_phase').length} open for quotes`}
          icon={<Users className="h-5 w-5" />}
        />
        <KPICard
          label="Active Quotations"
          value={activeQuotes.length}
          subtext="Max 1 active quote per group"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <KPICard
          label="Buyer Selections"
          value={selections.length}
          subtext={`${completedSales.length} confirmed completed`}
          accent="green"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <KPICard
          label="Referral Fees Owed"
          value={formatINR(feesOwed)}
          subtext="Applies only on confirmed sales"
          accent="amber"
          icon={<BadgeIndianRupee className="h-5 w-5" />}
        />
      </div>

      {/* Demand Board Preview */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            {dealer.brand} Groups in {dealer.city}
          </h2>
          <Link
            href="/dealer/groups"
            className="text-xs font-semibold text-brand-700 hover:underline"
          >
            All groups →
          </Link>
        </div>

        <div className="space-y-4">
          {groups.map((group) => {
            const myQuote = store.getDealerActiveQuotation(group.id, dealer.id);
            return (
              <div
                key={group.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{group.title}</h3>
                    <GroupStatusBadge status={group.status} />
                  </div>
                  <div className="max-w-md">
                    <ProgressBar
                      current={group.current_members}
                      target={group.target_members}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {myQuote ? (
                    <span className="rounded-lg bg-savings-50 px-3 py-1.5 text-xs font-semibold text-savings-700 tabular-nums">
                      Your Quote: {formatINR(myQuote.on_road_price)}
                    </span>
                  ) : null}
                  {group.status === 'offer_phase' &&
                  dealer.verification_status === 'approved' ? (
                    <Link
                      href={`/dealer/groups/${group.id}/quote`}
                      className="rounded-lg bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-800"
                    >
                      {myQuote ? 'Edit Quote' : 'Submit Quote'}
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {group.status === 'forming'
                        ? 'Waiting for target'
                        : 'Closed'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
