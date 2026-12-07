'use client';

import React from 'react';
import { formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { FeeStatusBadge, KPICard } from '@/components/UiPrimitives';

export default function AdminFeesPage() {
  const { store } = useGroupDrive();
  const salesRows = store.getSalesWithDetails();
  const analytics = store.getAnalytics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Confirmed Sales & Referral Fee Ledger
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Referral fees are generated strictly when dealerships confirm a
          completed purchase, calculated per their dealer agreement.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KPICard
          label="Confirmed Sales"
          value={analytics.completed_sales}
          accent="green"
        />
        <KPICard
          label="Referral Fees Owed"
          value={formatINR(analytics.referral_fees_owed)}
          accent="amber"
        />
        <KPICard
          label="Referral Fees Paid"
          value={formatINR(analytics.referral_fees_paid)}
          accent="blue"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Booking Ref</th>
              <th className="px-4 py-3">Dealership</th>
              <th className="px-4 py-3">Buyer & Group</th>
              <th className="px-4 py-3">Final Sale Price</th>
              <th className="px-4 py-3">Referral Fee</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Settlement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {salesRows.map(({ sale, dealer, buyer, group, referralFee }) => (
              <tr key={sale.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                  {sale.booking_reference}
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">
                    {dealer?.dealership_name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {dealer?.referral_fee_type === 'flat'
                      ? `Flat ${formatINR(dealer.referral_fee_value)}`
                      : `${dealer?.referral_fee_value}% agreement`}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-800">
                    {buyer?.full_name || buyer?.phone}
                  </div>
                  <div className="text-xs text-slate-500">{group?.title}</div>
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                  {formatINR(sale.final_sale_price)}
                </td>
                <td className="px-4 py-3 font-bold text-brand-700 tabular-nums">
                  {referralFee ? formatINR(referralFee.fee_amount) : '—'}
                </td>
                <td className="px-4 py-3">
                  {referralFee ? (
                    <FeeStatusBadge status={referralFee.status} />
                  ) : null}
                </td>
                <td className="px-4 py-3 text-right">
                  {referralFee && referralFee.status !== 'paid' ? (
                    <div className="inline-flex gap-2">
                      {referralFee.status === 'owed' ? (
                        <button
                          type="button"
                          onClick={() =>
                            store.updateReferralFeeStatus(
                              referralFee.id,
                              'invoiced'
                            )
                          }
                          className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        >
                          Mark Invoiced
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() =>
                          store.updateReferralFeeStatus(referralFee.id, 'paid')
                        }
                        className="rounded-lg bg-savings-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-savings-700"
                      >
                        Mark Paid
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-medium text-savings-700">
                      Settled
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {salesRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No dealer-confirmed sales yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
