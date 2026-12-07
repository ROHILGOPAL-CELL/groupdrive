'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { dealerOnboardingSchema } from '@groupdrive/shared';
import { useGroupDrive } from '@/lib/store-provider';
import { VerificationBadge } from '@/components/UiPrimitives';

export default function DealerOnboardingPage() {
  const router = useRouter();
  const { store } = useGroupDrive();
  const currentUser = store.getCurrentUser();
  const existing = store.getDealerByUserId(currentUser.id);

  const [dealershipName, setDealershipName] = useState(
    existing?.dealership_name ?? ''
  );
  const [brand, setBrand] = useState(existing?.brand ?? 'Hyundai');
  const [city, setCity] = useState(existing?.city ?? 'Bengaluru');
  const [address, setAddress] = useState(existing?.address ?? '');
  const [contactPhone, setContactPhone] = useState(
    existing?.contact_phone ?? currentUser.phone
  );
  const [gstNumber, setGstNumber] = useState(existing?.gst_number ?? '');
  const [agreementAccepted, setAgreementAccepted] = useState(
    existing?.agreement_accepted ?? false
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const parsed = dealerOnboardingSchema.safeParse({
      dealership_name: dealershipName,
      brand,
      city,
      address,
      contact_phone: contactPhone,
      gst_number: gstNumber || undefined,
      agreement_accepted: agreementAccepted,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check form fields');
      return;
    }

    store.submitDealerOnboarding(currentUser.id, parsed.data);
    setSaved(true);
    setTimeout(() => router.push('/dealer'), 700);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dealership Onboarding & Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register your authorised showroom details for GroupDrive Admin
            verification.
          </p>
        </div>
        {existing ? <VerificationBadge status={existing.verification_status} /> : null}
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
            Dealership profile saved! Redirecting to dashboard...
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Authorised Dealership Name
            </label>
            <input
              type="text"
              required
              value={dealershipName}
              onChange={(e) => setDealershipName(e.target.value)}
              placeholder="e.g. Trident Hyundai Indiranagar"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              OEM Brand
            </label>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            >
              <option value="Hyundai">Hyundai</option>
              <option value="Tata">Tata</option>
              <option value="Maruti Suzuki">Maruti Suzuki</option>
              <option value="Mahindra">Mahindra</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              City
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Showroom Contact Phone
            </label>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              GSTIN (Optional)
            </label>
            <input
              type="text"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="29AAACT1234F1Z5"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Showroom Address
            </label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={agreementAccepted}
            onChange={(e) => setAgreementAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700"
          />
          <span>
            I accept the <strong>GroupDrive Dealer Referral Agreement</strong>: a
            referral fee applies strictly on purchases confirmed completed by our
            dealership.
          </span>
        </label>

        <button
          type="submit"
          className="w-full rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
        >
          {existing ? 'Update Dealership Profile' : 'Submit for Admin Approval'}
        </button>
      </form>
    </div>
  );
}
