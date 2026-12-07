'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { createGroupSchema, formatINR } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { GroupStatusBadge, ProgressBar } from '@/components/UiPrimitives';

export default function AdminGroupsPage() {
  const { store } = useGroupDrive();
  const variants = store.getVariants();
  const carsById = Object.fromEntries(store.getCars().map((c) => [c.id, c]));
  const groups = store.getGroupsWithDetails();
  const allQuotes = store.getAllQuotationsWithDetails();

  const [variantId, setVariantId] = useState(variants[0]?.id ?? '');
  const [city, setCity] = useState('Bengaluru');
  const [title, setTitle] = useState('');
  const [targetMembers, setTargetMembers] = useState('20');
  const [joinDays, setJoinDays] = useState('14');
  const [error, setError] = useState<string | null>(null);

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = createGroupSchema.safeParse({
      variant_id: variantId,
      city,
      title,
      target_members: Number(targetMembers),
      min_members: Number(targetMembers),
      join_days: Number(joinDays),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid group input');
      return;
    }
    store.createGroup(parsed.data);
    setTitle('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Groups & Quotations Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create demand groups, open offer phases, close completed batches, and
          audit submitted dealer quotations.
        </p>
      </div>

      {/* Create Group */}
      <form
        onSubmit={handleCreateGroup}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Plus className="h-4 w-4 text-brand-700" /> Create New Demand Group
        </h2>
        {error ? <p className="text-xs text-rose-600">{error}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm lg:col-span-2"
          >
            {variants.map((v) => {
              const car = carsById[v.car_id];
              return (
                <option key={v.id} value={v.id}>
                  {car?.brand} {car?.model} — {v.name}
                </option>
              );
            })}
          </select>
          <input
            type="text"
            required
            placeholder="Group Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={2}
              max={100}
              value={targetMembers}
              onChange={(e) => setTargetMembers(e.target.value)}
              title="Target members"
              className="w-20 rounded-xl border border-slate-200 px-2.5 py-2 text-sm tabular-nums"
            />
            <input
              type="number"
              min={1}
              max={60}
              value={joinDays}
              onChange={(e) => setJoinDays(e.target.value)}
              title="Days until deadline"
              className="w-20 rounded-xl border border-slate-200 px-2.5 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-800"
        >
          Launch Group
        </button>
      </form>

      {/* Group List */}
      <div className="space-y-4">
        {groups.map((group) => {
          const groupQuotes = allQuotes.filter((q) => q.quotation.group_id === group.id);
          return (
            <div
              key={group.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">
                      {group.title}
                    </h3>
                    <GroupStatusBadge status={group.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {group.car.brand} {group.car.model} • {group.variant.name} •{' '}
                    {group.city}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.status === 'forming' ? (
                    <button
                      type="button"
                      onClick={() =>
                        store.transitionGroupStatus(group.id, 'offer_phase')
                      }
                      className="rounded-xl bg-savings-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-savings-700"
                    >
                      Open Offer Phase Now
                    </button>
                  ) : null}
                  {group.status === 'offer_phase' ? (
                    <button
                      type="button"
                      onClick={() => store.transitionGroupStatus(group.id, 'closed')}
                      className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                    >
                      Close Group
                    </button>
                  ) : null}
                  {group.status === 'forming' || group.status === 'offer_phase' ? (
                    <button
                      type="button"
                      onClick={() =>
                        store.transitionGroupStatus(group.id, 'cancelled')
                      }
                      className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 max-w-lg">
                <ProgressBar
                  current={group.current_members}
                  target={group.target_members}
                />
              </div>

              {groupQuotes.length > 0 ? (
                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                    Submitted Dealer Quotations ({groupQuotes.length})
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {groupQuotes.map(({ quotation, dealer }) => (
                      <div
                        key={quotation.id}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-sm"
                      >
                        <span className="font-medium text-slate-800">
                          {dealer?.dealership_name}
                        </span>
                        <span className="font-bold text-savings-700 tabular-nums">
                          {formatINR(quotation.on_road_price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
