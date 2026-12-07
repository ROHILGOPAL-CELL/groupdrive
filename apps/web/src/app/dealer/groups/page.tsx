'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarClock, FileEdit, PlusCircle } from 'lucide-react';
import { daysUntil, formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { GroupStatusBadge, ProgressBar } from '@/components/UiPrimitives';

export default function DealerGroupsPage() {
  const { store } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const dealer = store.getDealerByUserId(currentUser.id);

  if (!dealer) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Please select a Dealer account or complete onboarding first.
      </div>
    );
  }

  const groups = store.getGroupsForDealer(dealer.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Group Demand Board ({dealer.brand} • {dealer.city})
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Groups in <strong>Offer Phase</strong> accept one active quotation per
          authorised dealership.
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No active groups for {dealer.brand} in {dealer.city} yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => {
            const myQuote = store.getDealerActiveQuotation(group.id, dealer.id);
            const ranked = store.getRankedQuotationsForGroup(group.id);
            const bestQuote = ranked[0];
            const deadlineIso = group.offer_deadline ?? group.join_deadline;

            return (
              <div
                key={group.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                        {group.variant.name}
                      </p>
                      <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                        {group.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {group.variant.fuel_type} • {group.variant.transmission} • Base
                        Ex-Showroom {formatINR(group.variant.base_ex_showroom)}
                      </p>
                    </div>
                    <GroupStatusBadge status={group.status} />
                  </div>

                  <ProgressBar
                    current={group.current_members}
                    target={group.target_members}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="h-4 w-4 text-slate-400" />
                      {group.status === 'offer_phase'
                        ? `Offer window: ${daysUntil(deadlineIso)}d left`
                        : `Join deadline: ${daysUntil(deadlineIso)}d left`}
                    </span>
                    <span className="font-medium">
                      {ranked.length} competing offer{ranked.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {myQuote ? (
                    <div className="rounded-xl border border-savings-200 bg-savings-50/70 p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-savings-700">
                        <span>Your Active Quote</span>
                        <span className="tabular-nums">
                          {formatINR(myQuote.on_road_price)}
                        </span>
                      </div>
                      <p className="mt-1 text-savings-700/80">
                        Discount: {formatINR(myQuote.discount_amount)} •{' '}
                        {bestQuote?.id === myQuote.id
                          ? 'Currently the Best Offer!'
                          : `Current Best: ${formatINR(bestQuote?.on_road_price ?? myQuote.on_road_price)}`}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  {group.status === 'offer_phase' &&
                  dealer.verification_status === 'approved' ? (
                    <Link
                      href={`/dealer/groups/${group.id}/quote`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                    >
                      {myQuote ? (
                        <>
                          <FileEdit className="h-4 w-4" /> Edit Quotation
                        </>
                      ) : (
                        <>
                          <PlusCircle className="h-4 w-4" /> Submit Quotation
                        </>
                      )}
                    </Link>
                  ) : (
                    <div className="rounded-xl bg-slate-100 px-4 py-2.5 text-center text-xs font-medium text-slate-500">
                      {dealer.verification_status !== 'approved'
                        ? 'Awaiting Admin Approval'
                        : group.status === 'forming'
                        ? 'Quoting opens once group reaches target / deadline'
                        : 'Group Closed'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
