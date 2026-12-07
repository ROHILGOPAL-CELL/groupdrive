'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  calculateOnRoadPrice,
  formatINR,
  quotationInputSchema,
} from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { GroupStatusBadge, ProgressBar } from '@/components/UiPrimitives';

export default function DealerQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { store } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const dealer = store.getDealerByUserId(currentUser.id);
  const group = store.getGroupById(id);

  const existing = dealer
    ? store.getDealerActiveQuotation(id, dealer.id)
    : undefined;

  const [exShowroom, setExShowroom] = useState(
    String(existing?.ex_showroom_price ?? group?.variant.base_ex_showroom ?? 0)
  );
  const [insurance, setInsurance] = useState(
    String(existing?.insurance_amount ?? 58000)
  );
  const [registration, setRegistration] = useState(
    String(existing?.registration_amount ?? 260000)
  );
  const [discount, setDiscount] = useState(
    String(existing?.discount_amount ?? 50000)
  );
  const [validDays, setValidDays] = useState('7');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!dealer || !group) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Group or dealership not found.
      </div>
    );
  }

  const ranked = store.getRankedQuotationsForGroup(group.id);
  const liveOnRoad = calculateOnRoadPrice({
    ex_showroom_price: Number(exShowroom) || 0,
    insurance_amount: Number(insurance) || 0,
    registration_amount: Number(registration) || 0,
    discount_amount: Number(discount) || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = quotationInputSchema.safeParse({
      ex_showroom_price: Number(exShowroom),
      insurance_amount: Number(insurance),
      registration_amount: Number(registration),
      discount_amount: Number(discount),
      valid_days: Number(validDays),
      notes,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid quotation values');
      return;
    }

    try {
      store.upsertDealerQuotation(group.id, dealer.id, parsed.data);
      setSaved(true);
      setTimeout(() => router.push('/dealer/groups'), 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save quotation');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dealer/groups"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Group Demand
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-brand-700">
              {group.car.brand} {group.car.model} • {group.variant.name}
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              {existing ? 'Edit Active Quotation' : 'Submit Group Quotation'}
            </h1>
          </div>
          <GroupStatusBadge status={group.status} />
        </div>
        <div className="mt-4">
          <ProgressBar
            current={group.current_members}
            target={group.target_members}
          />
        </div>
        {ranked.length > 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Current lowest competing offer in this group:{' '}
            <strong className="text-savings-700 tabular-nums">
              {formatINR(ranked[0].on_road_price)}
            </strong>{' '}
            ({ranked.length} active quote{ranked.length === 1 ? '' : 's'})
          </p>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        {saved ? (
          <div className="flex items-center gap-2 rounded-xl border border-savings-200 bg-savings-50 px-4 py-3 text-sm text-savings-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Quotation published to all {group.current_members} group buyers!
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Ex-Showroom Price (₹)
            </label>
            <input
              type="number"
              required
              value={exShowroom}
              onChange={(e) => setExShowroom(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Insurance (₹)
            </label>
            <input
              type="number"
              required
              value={insurance}
              onChange={(e) => setInsurance(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Registration / Road Tax (₹)
            </label>
            <input
              type="number"
              required
              value={registration}
              onChange={(e) => setRegistration(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-savings-700">
              Group Discount (₹)
            </label>
            <input
              type="number"
              required
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-savings-200 bg-savings-50/40 px-3.5 py-2.5 text-sm font-semibold text-savings-700 tabular-nums focus:border-savings-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Quote Validity (Days)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              required
              value={validDays}
              onChange={(e) => setValidDays(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm tabular-nums focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
            <span className="text-xs font-semibold uppercase text-brand-700">
              Final On-Road Price
            </span>
            <span className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
              {formatINR(liveOnRoad)}
            </span>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Value-Adds & Delivery Terms
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Zero-dep insurance, complimentary accessories, 14-day priority delivery..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          {existing ? 'Update Active Quotation' : 'Publish Quotation to Group'}
        </button>
      </form>
    </div>
  );
}
