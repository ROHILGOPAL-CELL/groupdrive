'use client';

import React, { useState } from 'react';
import { CheckCircle2, Phone, Ticket } from 'lucide-react';
import { formatINR, formatTimelineLabel } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';

export default function DealerConversionsPage() {
  const { store } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const dealer = store.getDealerByUserId(currentUser.id);
  const [refsBySelection, setRefsBySelection] = useState<Record<string, string>>({});

  if (!dealer) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Switch to a Dealer account to view buyer selections and conversions.
      </div>
    );
  }

  const rows = store.getDealerSelections(dealer.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Buyer Selections & Completed Sales
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Connect with buyers who selected your quotation and confirm completed
          purchases. Referral fees apply only upon confirmation.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No buyers have selected your quotation yet.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map(({ selection, buyer, quotation, group, sale }) => {
            const invoiceRef =
              refsBySelection[selection.id] ?? `INV-${selection.connection_code.slice(3)}`;

            return (
              <div
                key={selection.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold text-brand-700">
                      <Ticket className="h-3.5 w-3.5" />
                      {selection.connection_code}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      {buyer?.full_name || 'Verified Buyer'}
                    </h2>
                    {sale?.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-savings-50 px-2.5 py-0.5 text-xs font-semibold text-savings-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sale Completed ({sale.booking_reference})
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        Pending Dealership Visit
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600">
                    {group?.title} • Quoted On-Road:{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {formatINR(quotation?.on_road_price ?? 0)}
                    </strong>
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {buyer?.phone}
                    </span>
                    <span>
                      Timeline: {formatTimelineLabel(buyer?.purchase_timeline ?? null)}
                    </span>
                  </div>
                </div>

                {sale?.status === 'completed' ? (
                  <div className="rounded-xl border border-savings-200 bg-savings-50 px-4 py-3 text-right text-xs">
                    <div className="font-semibold text-savings-700">
                      Confirmed Price: {formatINR(sale.final_sale_price)}
                    </div>
                    <div className="mt-0.5 text-savings-700/80">
                      Invoice Ref: {sale.booking_reference}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={invoiceRef}
                      onChange={(e) =>
                        setRefsBySelection((prev) => ({
                          ...prev,
                          [selection.id]: e.target.value,
                        }))
                      }
                      placeholder="Booking / Invoice Ref"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        store.markSaleCompleted(
                          selection.id,
                          dealer.id,
                          invoiceRef,
                          quotation?.on_road_price ?? 0
                        )
                      }
                      className="rounded-xl bg-savings-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-savings-700"
                    >
                      Mark Sale Completed
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
