import type {
  Car,
  Dealer,
  Group,
  GroupMember,
  PlatformAnalytics,
  Quotation,
  ReferralFee,
  Sale,
  Selection,
  User,
} from './types';

export interface RuleCheckResult {
  allowed: boolean;
  reason?: string;
}

export function canJoinGroup(
  group: Group,
  user: User,
  existingMembership?: GroupMember,
  now: Date = new Date()
): RuleCheckResult {
  if (user.role !== 'buyer') {
    return { allowed: false, reason: 'Only buyers can join demand groups.' };
  }
  if (group.status !== 'forming') {
    return { allowed: false, reason: 'Group is no longer accepting new members.' };
  }
  if (new Date(group.join_deadline).getTime() < now.getTime()) {
    return { allowed: false, reason: 'The join deadline for this group has passed.' };
  }
  if (existingMembership?.status === 'active') {
    return { allowed: false, reason: 'You are already a member of this group.' };
  }
  if (!user.city || !user.purchase_timeline || user.budget_max == null) {
    return { allowed: false, reason: 'Complete your buyer qualification profile first.' };
  }
  return { allowed: true };
}

export function canLeaveGroup(
  group: Group,
  existingMembership?: GroupMember
): RuleCheckResult {
  if (!existingMembership || existingMembership.status !== 'active') {
    return { allowed: false, reason: 'You are not an active member of this group.' };
  }
  if (group.status !== 'forming') {
    return {
      allowed: false,
      reason: 'Cannot leave a group after the offer phase has started.',
    };
  }
  return { allowed: true };
}

export function canSubmitOrEditQuotation(
  group: Group,
  car: Car,
  dealer: Dealer,
  existingActiveQuotation?: Quotation
): RuleCheckResult {
  if (dealer.verification_status !== 'approved') {
    return { allowed: false, reason: 'Your dealership must be approved by an admin first.' };
  }
  if (group.status !== 'offer_phase') {
    return {
      allowed: false,
      reason: 'Quotations can only be submitted or edited during the offer phase.',
    };
  }
  if (dealer.brand.toLowerCase() !== car.brand.toLowerCase()) {
    return { allowed: false, reason: `Only ${car.brand} dealerships can quote on this group.` };
  }
  if (dealer.city.toLowerCase() !== group.city.toLowerCase()) {
    return { allowed: false, reason: `Only ${group.city} dealerships can quote on this group.` };
  }
  if (existingActiveQuotation && existingActiveQuotation.dealer_id !== dealer.id) {
    return { allowed: false, reason: 'Invalid quotation ownership.' };
  }
  return { allowed: true };
}

export function canSelectOffer(
  group: Group,
  membership: GroupMember | undefined,
  quotation: Quotation,
  now: Date = new Date()
): RuleCheckResult {
  if (group.status !== 'offer_phase') {
    return { allowed: false, reason: 'Offers can only be selected while the offer phase is live.' };
  }
  if (!membership || membership.status !== 'active') {
    return { allowed: false, reason: 'Join this group to select an offer.' };
  }
  if (quotation.group_id !== group.id || quotation.status !== 'active') {
    return { allowed: false, reason: 'This quotation is not active for this group.' };
  }
  if (new Date(quotation.valid_until).getTime() < now.getTime()) {
    return { allowed: false, reason: 'This quotation has expired.' };
  }
  return { allowed: true };
}

export function shouldOpenOfferPhase(group: Group, now: Date = new Date()): boolean {
  if (group.status !== 'forming') return false;
  if (group.current_members >= group.min_members) return true;
  if (new Date(group.join_deadline).getTime() <= now.getTime()) return true;
  return false;
}

export function computeAnalytics(params: {
  groups: Group[];
  quotations: Quotation[];
  groupMembers: GroupMember[];
  selections: Selection[];
  sales: Sale[];
  referralFees: ReferralFee[];
}): PlatformAnalytics {
  const nonCancelledGroups = params.groups.filter((g) => g.status !== 'cancelled');
  const formingGroups = nonCancelledGroups.filter((g) => g.status === 'forming').length;
  const offerPhaseGroups = nonCancelledGroups.filter((g) => g.status === 'offer_phase').length;
  const closedGroups = nonCancelledGroups.filter((g) => g.status === 'closed').length;

  const offersReceived = params.quotations.filter((q) => q.status === 'active').length;

  // Use sum of group current_members when seeded aggregate exceeds individual demo rows
  const activeMemberRows = params.groupMembers.filter((m) => m.status === 'active').length;
  const sumGroupCounters = nonCancelledGroups.reduce((sum, g) => sum + g.current_members, 0);
  const totalGroupMembers = Math.max(activeMemberRows, sumGroupCounters);

  const totalSelections = params.selections.filter((s) => s.status !== 'cancelled').length;
  const completedSales = params.sales.filter((s) => s.status === 'completed').length;

  const conversionRate =
    totalGroupMembers > 0
      ? Number(((completedSales / totalGroupMembers) * 100).toFixed(1))
      : 0;

  const referralFeesOwed = params.referralFees
    .filter((f) => f.status === 'owed' || f.status === 'invoiced')
    .reduce((sum, f) => sum + f.fee_amount, 0);

  const referralFeesPaid = params.referralFees
    .filter((f) => f.status === 'paid')
    .reduce((sum, f) => sum + f.fee_amount, 0);

  return {
    groups_formed: nonCancelledGroups.length,
    forming_groups: formingGroups,
    offer_phase_groups: offerPhaseGroups,
    closed_groups: closedGroups,
    offers_received: offersReceived,
    total_group_members: totalGroupMembers,
    total_selections: totalSelections,
    completed_sales: completedSales,
    conversion_rate: conversionRate,
    referral_fees_owed: referralFeesOwed,
    referral_fees_paid: referralFeesPaid,
  };
}
