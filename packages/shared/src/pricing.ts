import type {
  Dealer,
  GroupStatus,
  PurchaseTimeline,
  Quotation,
  RankedQuotation,
} from './types';

export interface PriceBreakdownInput {
  ex_showroom_price: number;
  insurance_amount: number;
  registration_amount: number;
  discount_amount: number;
}

/**
 * Computes final on-road price identically to the PostgreSQL generated column.
 */
export function calculateOnRoadPrice(input: PriceBreakdownInput): number {
  const total =
    input.ex_showroom_price +
    input.insurance_amount +
    input.registration_amount -
    input.discount_amount;
  return Math.max(0, Math.round(total));
}

/**
 * Ranks active, non-expired quotations by lowest on-road price and marks the best offer.
 */
export function rankQuotations(
  quotations: Quotation[],
  dealersById: Record<string, Dealer>,
  now: Date = new Date()
): RankedQuotation[] {
  const eligible = quotations.filter(
    (q) => q.status === 'active' && new Date(q.valid_until).getTime() >= now.getTime()
  );

  if (eligible.length === 0) {
    return [];
  }

  const sorted = [...eligible].sort((a, b) => a.on_road_price - b.on_road_price);
  const highestPrice = sorted[sorted.length - 1].on_road_price;
  const lowestPrice = sorted[0].on_road_price;

  return sorted
    .filter((q) => Boolean(dealersById[q.dealer_id]))
    .map((q, index) => ({
      ...q,
      dealer: dealersById[q.dealer_id],
      is_best_offer: q.on_road_price === lowestPrice,
      savings_vs_highest: Math.max(0, highestPrice - q.on_road_price),
      rank: index + 1,
    }));
}

/**
 * Calculates the referral fee owed by a dealer upon a completed sale.
 */
export function calculateReferralFee(
  dealer: Pick<Dealer, 'referral_fee_type' | 'referral_fee_value'>,
  finalSalePrice: number
): number {
  if (dealer.referral_fee_type === 'percent') {
    return Math.round((finalSalePrice * dealer.referral_fee_value) / 100);
  }
  return Math.round(dealer.referral_fee_value);
}

/**
 * Formats an INR monetary amount using Indian numbering (lakhs/crores).
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats compact INR value (e.g. ₹18.74L).
 */
export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}

export function formatTimelineLabel(timeline: PurchaseTimeline | null): string {
  switch (timeline) {
    case 'immediate':
      return 'Immediate (0–30 days)';
    case '1_3_months':
      return '1–3 months';
    case '3_6_months':
      return '3–6 months';
    default:
      return 'Not set';
  }
}

export function formatGroupStatus(status: GroupStatus): string {
  switch (status) {
    case 'forming':
      return 'Forming Group';
    case 'offer_phase':
      return 'Offers Live';
    case 'closed':
      return 'Closed';
    case 'cancelled':
      return 'Cancelled';
  }
}

export function daysUntil(isoDate: string, now: Date = new Date()): number {
  const diffMs = new Date(isoDate).getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
