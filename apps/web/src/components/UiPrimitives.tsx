import React from 'react';
import {
  formatGroupStatus,
  formatINR,
  type GroupStatus,
  type QualificationStatus,
  type ReferralFeeStatus,
  type VerificationStatus,
} from '@groupdrive/shared';

export function KPICard({
  label,
  value,
  subtext,
  accent = 'blue',
  icon,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  accent?: 'blue' | 'green' | 'amber' | 'slate';
  icon?: React.ReactNode;
}) {
  const accentStyles = {
    blue: 'border-brand-100 bg-white',
    green: 'border-savings-100 bg-savings-50/40',
    amber: 'border-amber-200 bg-amber-50/40',
    slate: 'border-slate-200 bg-white',
  }[accent];

  const valueStyles = {
    blue: 'text-slate-900',
    green: 'text-savings-700',
    amber: 'text-amber-700',
    slate: 'text-slate-900',
  }[accent];

  return (
    <div className={`rounded-xl border p-5 shadow-sm ${accentStyles}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className={`mt-2 text-2xl font-bold tabular-nums ${valueStyles}`}>
            {value}
          </p>
          {subtext ? <p className="mt-1 text-xs text-slate-500">{subtext}</p> : null}
        </div>
        {icon ? (
          <div className="rounded-lg bg-brand-50 p-2.5 text-brand-700">{icon}</div>
        ) : null}
      </div>
    </div>
  );
}

export function ProgressBar({
  current,
  target,
}: {
  current: number;
  target: number;
}) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  const isFull = current >= target;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
        <span className="text-slate-700 tabular-nums">
          <strong className="text-slate-900">{current}</strong> / {target} buyers joined
        </span>
        <span className={isFull ? 'font-semibold text-savings-700' : 'text-brand-700'}>
          {pct}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isFull ? 'bg-savings-600' : 'bg-brand-600'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function GroupStatusBadge({ status }: { status: GroupStatus }) {
  const styles: Record<GroupStatus, string> = {
    forming: 'bg-brand-50 text-brand-700 border-brand-200',
    offer_phase: 'bg-savings-50 text-savings-700 border-savings-200',
    closed: 'bg-slate-100 text-slate-700 border-slate-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {formatGroupStatus(status)}
    </span>
  );
}

export function VerificationBadge({
  status,
}: {
  status: VerificationStatus | QualificationStatus;
}) {
  const styles: Record<string, string> = {
    approved: 'bg-savings-50 text-savings-700 border-savings-200',
    verified: 'bg-savings-50 text-savings-700 border-savings-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        styles[status] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

export function FeeStatusBadge({ status }: { status: ReferralFeeStatus }) {
  const styles: Record<ReferralFeeStatus, string> = {
    owed: 'bg-amber-50 text-amber-700 border-amber-200',
    invoiced: 'bg-brand-50 text-brand-700 border-brand-200',
    paid: 'bg-savings-50 text-savings-700 border-savings-200',
    waived: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function PriceCell({ amount }: { amount: number }) {
  return <span className="font-semibold tabular-nums">{formatINR(amount)}</span>;
}
