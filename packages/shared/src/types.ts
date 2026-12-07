export type UserRole = 'buyer' | 'dealer' | 'admin';

export type PurchaseTimeline = 'immediate' | '1_3_months' | '3_6_months';

export type QualificationStatus = 'pending' | 'verified' | 'rejected';

export type VerificationStatus = 'pending' | 'approved' | 'suspended';

export type GroupStatus = 'forming' | 'offer_phase' | 'closed' | 'cancelled';

export type QuotationStatus = 'active' | 'withdrawn' | 'expired';

export type SelectionStatus = 'selected' | 'contacted' | 'cancelled';

export type SaleStatus = 'pending_confirmation' | 'completed' | 'cancelled';

export type ReferralFeeType = 'flat' | 'percent';

export type ReferralFeeStatus = 'owed' | 'invoiced' | 'paid' | 'waived';

export type NotificationType =
  | 'milestone'
  | 'offer_phase_open'
  | 'new_offer'
  | 'deadline'
  | 'selection_confirmed'
  | 'sale_completed';

export interface User {
  id: string;
  phone: string;
  full_name: string;
  role: UserRole;
  city: string;
  budget_min: number | null;
  budget_max: number | null;
  purchase_timeline: PurchaseTimeline | null;
  qualification_status: QualificationStatus;
  created_at: string;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  body_type: 'SUV' | 'Sedan' | 'Hatchback' | 'EV' | 'MPV';
  fuel_types: string[];
  image_url: string;
  description: string;
  is_active: boolean;
  created_at: string;
}

export interface Variant {
  id: string;
  car_id: string;
  name: string;
  fuel_type: string;
  transmission: string;
  base_ex_showroom: number;
  specs: Record<string, string | number>;
  is_active: boolean;
  created_at: string;
}

export interface Dealer {
  id: string;
  user_id: string;
  dealership_name: string;
  brand: string;
  city: string;
  address: string;
  contact_phone: string;
  gst_number: string | null;
  agreement_accepted: boolean;
  referral_fee_type: ReferralFeeType;
  referral_fee_value: number;
  verification_status: VerificationStatus;
  verified_at: string | null;
  created_at: string;
}

export interface Group {
  id: string;
  variant_id: string;
  city: string;
  title: string;
  target_members: number;
  min_members: number;
  current_members: number;
  status: GroupStatus;
  join_deadline: string;
  offer_deadline: string | null;
  created_by: string | null;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  status: 'active' | 'left';
  joined_at: string;
  left_at: string | null;
}

export interface Quotation {
  id: string;
  group_id: string;
  dealer_id: string;
  ex_showroom_price: number;
  insurance_amount: number;
  registration_amount: number;
  discount_amount: number;
  on_road_price: number;
  notes: string;
  valid_until: string;
  status: QuotationStatus;
  created_at: string;
  updated_at: string;
}

export interface Selection {
  id: string;
  group_id: string;
  quotation_id: string;
  buyer_id: string;
  dealer_id: string;
  connection_code: string;
  status: SelectionStatus;
  selected_at: string;
}

export interface Sale {
  id: string;
  selection_id: string;
  group_id: string;
  dealer_id: string;
  buyer_id: string;
  final_sale_price: number;
  booking_reference: string;
  status: SaleStatus;
  confirmed_by_dealer_at: string | null;
  created_at: string;
}

export interface ReferralFee {
  id: string;
  sale_id: string;
  dealer_id: string;
  fee_amount: number;
  status: ReferralFeeStatus;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  metadata: Record<string, string>;
  is_read: boolean;
  created_at: string;
}

export interface GroupWithDetails extends Group {
  car: Car;
  variant: Variant;
  active_quotes_count: number;
  best_on_road_price: number | null;
}

export interface RankedQuotation extends Quotation {
  dealer: Dealer;
  is_best_offer: boolean;
  savings_vs_highest: number;
  rank: number;
}

export interface PlatformAnalytics {
  groups_formed: number;
  forming_groups: number;
  offer_phase_groups: number;
  closed_groups: number;
  offers_received: number;
  total_group_members: number;
  total_selections: number;
  completed_sales: number;
  conversion_rate: number;
  referral_fees_owed: number;
  referral_fees_paid: number;
}
