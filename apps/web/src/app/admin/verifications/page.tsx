'use client';

import React from 'react';
import { formatINR, formatTimelineLabel } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { VerificationBadge } from '@/components/UiPrimitives';

export default function AdminVerificationsPage() {
  const { store } = useGroupDrive();
  const dealers = store.getDealers();
  const buyers = store.getUsers().filter((u) => u.role === 'buyer');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dealer & Buyer Verifications
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Approve authorised dealerships to submit offers and verify qualified
          buyers.
        </p>
      </div>

      {/* Dealers */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Authorised Dealerships</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {dealers.map((dealer) => (
            <div
              key={dealer.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {dealer.dealership_name}
                    </h3>
                    <p className="text-xs font-semibold text-brand-700">
                      {dealer.brand} • {dealer.city}
                    </p>
                  </div>
                  <VerificationBadge status={dealer.verification_status} />
                </div>
                <p className="text-xs text-slate-600">{dealer.address}</p>
                <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                  <span>Phone: {dealer.contact_phone}</span>
                  <span>GST: {dealer.gst_number || 'N/A'}</span>
                  <span>
                    Fee:{' '}
                    {dealer.referral_fee_type === 'flat'
                      ? formatINR(dealer.referral_fee_value)
                      : `${dealer.referral_fee_value}%`}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                {dealer.verification_status !== 'approved' ? (
                  <button
                    type="button"
                    onClick={() => store.setDealerVerification(dealer.id, 'approved')}
                    className="rounded-xl bg-savings-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-savings-700"
                  >
                    Approve Dealer
                  </button>
                ) : null}
                {dealer.verification_status !== 'suspended' ? (
                  <button
                    type="button"
                    onClick={() => store.setDealerVerification(dealer.id, 'suspended')}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Suspend
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Buyers */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Buyer Qualifications</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Budget Range</th>
                <th className="px-4 py-3">Timeline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {buyers.map((buyer) => (
                <tr key={buyer.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      {buyer.full_name || 'New Buyer'}
                    </div>
                    <div className="text-xs text-slate-500">{buyer.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{buyer.city}</td>
                  <td className="px-4 py-3 text-slate-700 tabular-nums">
                    {buyer.budget_min && buyer.budget_max
                      ? `${formatINR(buyer.budget_min)} – ${formatINR(buyer.budget_max)}`
                      : 'Incomplete'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {formatTimelineLabel(buyer.purchase_timeline)}
                  </td>
                  <td className="px-4 py-3">
                    <VerificationBadge status={buyer.qualification_status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          store.setBuyerQualificationStatus(buyer.id, 'verified')
                        }
                        className="rounded-lg bg-savings-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-savings-700"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          store.setBuyerQualificationStatus(buyer.id, 'rejected')
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
