import type {
  AppNotification,
  Car,
  Dealer,
  Group,
  GroupMember,
  Quotation,
  ReferralFee,
  Sale,
  Selection,
  User,
  Variant,
} from './types';

export interface GroupDriveDataset {
  users: User[];
  cars: Car[];
  variants: Variant[];
  dealers: Dealer[];
  groups: Group[];
  groupMembers: GroupMember[];
  quotations: Quotation[];
  selections: Selection[];
  sales: Sale[];
  referralFees: ReferralFee[];
  notifications: AppNotification[];
}

const daysFromNow = (days: number): string =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

export const DEMO_USER_IDS = {
  BUYER_AARAV: '11111111-1111-1111-1111-111111111101',
  BUYER_PRIYA: '11111111-1111-1111-1111-111111111102',
  DEALER_TRIDENT: '22222222-2222-2222-2222-222222222201',
  DEALER_ADVAITH: '22222222-2222-2222-2222-222222222202',
  DEALER_KEY_TATA: '22222222-2222-2222-2222-222222222203',
  DEALER_BIMAL_NEXA: '22222222-2222-2222-2222-222222222204',
  ADMIN: '99999999-9999-9999-9999-999999999999',
} as const;

export function createSeedDataset(): GroupDriveDataset {
  const users: User[] = [
    {
      id: DEMO_USER_IDS.BUYER_AARAV,
      phone: '+919876543210',
      full_name: 'Aarav Sharma',
      role: 'buyer',
      city: 'Bengaluru',
      budget_min: 1400000,
      budget_max: 2200000,
      purchase_timeline: 'immediate',
      qualification_status: 'verified',
      created_at: daysAgo(14),
    },
    {
      id: DEMO_USER_IDS.BUYER_PRIYA,
      phone: '+919876543211',
      full_name: 'Priya Nair',
      role: 'buyer',
      city: 'Bengaluru',
      budget_min: 1100000,
      budget_max: 1650000,
      purchase_timeline: '1_3_months',
      qualification_status: 'pending',
      created_at: daysAgo(3),
    },
    {
      id: DEMO_USER_IDS.DEALER_TRIDENT,
      phone: '+919876543221',
      full_name: 'Rohan Kulkarni',
      role: 'dealer',
      city: 'Bengaluru',
      budget_min: null,
      budget_max: null,
      purchase_timeline: null,
      qualification_status: 'verified',
      created_at: daysAgo(25),
    },
    {
      id: DEMO_USER_IDS.DEALER_ADVAITH,
      phone: '+919876543222',
      full_name: 'Sneha Rao',
      role: 'dealer',
      city: 'Bengaluru',
      budget_min: null,
      budget_max: null,
      purchase_timeline: null,
      qualification_status: 'verified',
      created_at: daysAgo(22),
    },
    {
      id: DEMO_USER_IDS.DEALER_KEY_TATA,
      phone: '+919876543223',
      full_name: 'Vikram Hegde',
      role: 'dealer',
      city: 'Bengaluru',
      budget_min: null,
      budget_max: null,
      purchase_timeline: null,
      qualification_status: 'verified',
      created_at: daysAgo(18),
    },
    {
      id: DEMO_USER_IDS.DEALER_BIMAL_NEXA,
      phone: '+919876543224',
      full_name: 'Meera Joshi',
      role: 'dealer',
      city: 'Bengaluru',
      budget_min: null,
      budget_max: null,
      purchase_timeline: null,
      qualification_status: 'verified',
      created_at: daysAgo(2),
    },
    {
      id: DEMO_USER_IDS.ADMIN,
      phone: '+919876543299',
      full_name: 'GroupDrive Ops Admin',
      role: 'admin',
      city: 'Bengaluru',
      budget_min: null,
      budget_max: null,
      purchase_timeline: null,
      qualification_status: 'verified',
      created_at: daysAgo(40),
    },
  ];

  const cars: Car[] = [
    {
      id: '33333333-3333-3333-3333-333333333301',
      brand: 'Hyundai',
      model: 'Creta',
      body_type: 'SUV',
      fuel_types: ['Petrol', 'Diesel'],
      image_url:
        'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=900&q=80',
      description:
        "India's bestselling mid-size SUV with ADAS Level 2, panoramic sunroof, and ventilated seats.",
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '33333333-3333-3333-3333-333333333302',
      brand: 'Tata',
      model: 'Nexon',
      body_type: 'SUV',
      fuel_types: ['Petrol', 'Diesel', 'EV'],
      image_url:
        'https://images.unsplash.com/photo-1549317661-bd82d8ce0db2?w=900&q=80',
      description:
        '5-star Global NCAP compact SUV with dual-screen cockpit and connected car suite.',
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '33333333-3333-3333-3333-333333333303',
      brand: 'Maruti Suzuki',
      model: 'Grand Vitara',
      body_type: 'SUV',
      fuel_types: ['Petrol', 'Hybrid'],
      image_url:
        'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900&q=80',
      description:
        'Strong-hybrid efficiency (27.97 kmpl) paired with refined urban drivability.',
      is_active: true,
      created_at: daysAgo(28),
    },
    {
      id: '33333333-3333-3333-3333-333333333304',
      brand: 'Mahindra',
      model: 'XUV700',
      body_type: 'SUV',
      fuel_types: ['Petrol', 'Diesel'],
      image_url:
        'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900&q=80',
      description:
        'Flagship 7-seater performance SUV with dual HD superscreens and ADAS safety.',
      is_active: true,
      created_at: daysAgo(28),
    },
  ];

  const variants: Variant[] = [
    {
      id: '44444444-4444-4444-4444-444444444401',
      car_id: cars[0].id,
      name: 'SX(O) 1.5 Petrol IVT',
      fuel_type: 'Petrol',
      transmission: 'Automatic (IVT)',
      base_ex_showroom: 1874000,
      specs: { mileage: '17.4 kmpl', seats: 5, safety: '6 Airbags + ADAS' },
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '44444444-4444-4444-4444-444444444402',
      car_id: cars[0].id,
      name: 'SX Tech 1.5 Petrol MT',
      fuel_type: 'Petrol',
      transmission: 'Manual',
      base_ex_showroom: 1602000,
      specs: { mileage: '17.4 kmpl', seats: 5, safety: '6 Airbags' },
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '44444444-4444-4444-4444-444444444403',
      car_id: cars[1].id,
      name: 'Fearless+ S Petrol DCA',
      fuel_type: 'Petrol',
      transmission: 'Automatic (DCA)',
      base_ex_showroom: 1470000,
      specs: { mileage: '17.0 kmpl', seats: 5, safety: '5-Star NCAP' },
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '44444444-4444-4444-4444-444444444404',
      car_id: cars[1].id,
      name: 'Creative+ 1.5 Diesel MT',
      fuel_type: 'Diesel',
      transmission: 'Manual',
      base_ex_showroom: 1320000,
      specs: { mileage: '23.2 kmpl', seats: 5, safety: '5-Star NCAP' },
      is_active: true,
      created_at: daysAgo(30),
    },
    {
      id: '44444444-4444-4444-4444-444444444405',
      car_id: cars[2].id,
      name: 'Alpha+ Strong Hybrid e-CVT',
      fuel_type: 'Hybrid',
      transmission: 'Automatic (e-CVT)',
      base_ex_showroom: 1993000,
      specs: { mileage: '27.97 kmpl', seats: 5, safety: '6 Airbags' },
      is_active: true,
      created_at: daysAgo(28),
    },
    {
      id: '44444444-4444-4444-4444-444444444406',
      car_id: cars[3].id,
      name: 'AX7 Luxury Pack Diesel AT',
      fuel_type: 'Diesel',
      transmission: 'Automatic (TC)',
      base_ex_showroom: 2499000,
      specs: { mileage: '16.5 kmpl', seats: 7, safety: '5-Star NCAP + ADAS' },
      is_active: true,
      created_at: daysAgo(28),
    },
  ];

  const dealers: Dealer[] = [
    {
      id: '55555555-5555-5555-5555-555555555501',
      user_id: DEMO_USER_IDS.DEALER_TRIDENT,
      dealership_name: 'Trident Hyundai Indiranagar',
      brand: 'Hyundai',
      city: 'Bengaluru',
      address: '100 Feet Road, Indiranagar, Bengaluru 560038',
      contact_phone: '+91 80 4112 8800',
      gst_number: '29AAACT1234F1Z5',
      agreement_accepted: true,
      referral_fee_type: 'flat',
      referral_fee_value: 18000,
      verification_status: 'approved',
      verified_at: daysAgo(20),
      created_at: daysAgo(24),
    },
    {
      id: '55555555-5555-5555-5555-555555555502',
      user_id: DEMO_USER_IDS.DEALER_ADVAITH,
      dealership_name: 'Advaith Hyundai Outer Ring Road',
      brand: 'Hyundai',
      city: 'Bengaluru',
      address: 'Bellandur Gate, ORR, Bengaluru 560103',
      contact_phone: '+91 80 4099 7700',
      gst_number: '29AAACA5678G1Z2',
      agreement_accepted: true,
      referral_fee_type: 'flat',
      referral_fee_value: 18000,
      verification_status: 'approved',
      verified_at: daysAgo(18),
      created_at: daysAgo(21),
    },
    {
      id: '55555555-5555-5555-5555-555555555503',
      user_id: DEMO_USER_IDS.DEALER_KEY_TATA,
      dealership_name: 'Key Motors Tata Koramangala',
      brand: 'Tata',
      city: 'Bengaluru',
      address: 'Hosur Main Road, Koramangala, Bengaluru 560095',
      contact_phone: '+91 80 4221 9900',
      gst_number: '29AAACK9012H1Z9',
      agreement_accepted: true,
      referral_fee_type: 'percent',
      referral_fee_value: 1.25,
      verification_status: 'approved',
      verified_at: daysAgo(15),
      created_at: daysAgo(17),
    },
    {
      id: '55555555-5555-5555-5555-555555555504',
      user_id: DEMO_USER_IDS.DEALER_BIMAL_NEXA,
      dealership_name: 'Bimal Nexa Whitefield',
      brand: 'Maruti Suzuki',
      city: 'Bengaluru',
      address: 'ITPL Main Road, Whitefield, Bengaluru 560066',
      contact_phone: '+91 80 4330 5500',
      gst_number: '29AAACB3456J1Z1',
      agreement_accepted: true,
      referral_fee_type: 'flat',
      referral_fee_value: 15000,
      verification_status: 'pending',
      verified_at: null,
      created_at: daysAgo(2),
    },
  ];

  const groups: Group[] = [
    {
      id: '66666666-6666-6666-6666-666666666601',
      variant_id: variants[0].id,
      city: 'Bengaluru',
      title: 'Creta SX(O) IVT — Bengaluru Batch #1',
      target_members: 20,
      min_members: 20,
      current_members: 20,
      status: 'offer_phase',
      join_deadline: daysAgo(2),
      offer_deadline: daysFromNow(5),
      created_by: DEMO_USER_IDS.ADMIN,
      created_at: daysAgo(14),
    },
    {
      id: '66666666-6666-6666-6666-666666666602',
      variant_id: variants[1].id,
      city: 'Bengaluru',
      title: 'Creta SX Tech MT — Bengaluru Batch #2',
      target_members: 20,
      min_members: 20,
      current_members: 19,
      status: 'forming',
      join_deadline: daysFromNow(9),
      offer_deadline: null,
      created_by: DEMO_USER_IDS.ADMIN,
      created_at: daysAgo(6),
    },
    {
      id: '66666666-6666-6666-6666-666666666603',
      variant_id: variants[2].id,
      city: 'Bengaluru',
      title: 'Nexon Fearless+ DCA — Bengaluru Batch #1',
      target_members: 20,
      min_members: 20,
      current_members: 17,
      status: 'forming',
      join_deadline: daysFromNow(4),
      offer_deadline: null,
      created_by: DEMO_USER_IDS.ADMIN,
      created_at: daysAgo(8),
    },
    {
      id: '66666666-6666-6666-6666-666666666604',
      variant_id: variants[4].id,
      city: 'Bengaluru',
      title: 'Grand Vitara Hybrid — Bengaluru Batch #1',
      target_members: 20,
      min_members: 20,
      current_members: 8,
      status: 'forming',
      join_deadline: daysFromNow(14),
      offer_deadline: null,
      created_by: DEMO_USER_IDS.ADMIN,
      created_at: daysAgo(4),
    },
    {
      id: '66666666-6666-6666-6666-666666666605',
      variant_id: variants[5].id,
      city: 'Bengaluru',
      title: 'XUV700 AX7L Diesel AT — Bengaluru Pilot',
      target_members: 20,
      min_members: 20,
      current_members: 20,
      status: 'closed',
      join_deadline: daysAgo(15),
      offer_deadline: daysAgo(5),
      created_by: DEMO_USER_IDS.ADMIN,
      created_at: daysAgo(28),
    },
  ];

  const groupMembers: GroupMember[] = [
    {
      id: 'gm-1',
      group_id: groups[0].id,
      user_id: DEMO_USER_IDS.BUYER_AARAV,
      status: 'active',
      joined_at: daysAgo(10),
      left_at: null,
    },
    {
      id: 'gm-2',
      group_id: groups[2].id,
      user_id: DEMO_USER_IDS.BUYER_AARAV,
      status: 'active',
      joined_at: daysAgo(5),
      left_at: null,
    },
    {
      id: 'gm-3',
      group_id: groups[0].id,
      user_id: DEMO_USER_IDS.BUYER_PRIYA,
      status: 'active',
      joined_at: daysAgo(7),
      left_at: null,
    },
  ];

  const quotations: Quotation[] = [
    {
      id: '77777777-7777-7777-7777-777777777701',
      group_id: groups[0].id,
      dealer_id: dealers[0].id,
      ex_showroom_price: 1874000,
      insurance_amount: 62000,
      registration_amount: 318500,
      discount_amount: 65000,
      on_road_price: 2189500,
      notes: 'Includes 3-year zero-dep insurance, mud flaps & 3D cabin mats.',
      valid_until: daysFromNow(5),
      status: 'active',
      created_at: daysAgo(2),
      updated_at: daysAgo(2),
    },
    {
      id: '77777777-7777-7777-7777-777777777702',
      group_id: groups[0].id,
      dealer_id: dealers[1].id,
      ex_showroom_price: 1874000,
      insurance_amount: 56500,
      registration_amount: 318500,
      discount_amount: 88000,
      on_road_price: 2161000,
      notes: 'Priority 14-day delivery + complimentary 5-year extended warranty.',
      valid_until: daysFromNow(5),
      status: 'active',
      created_at: daysAgo(1),
      updated_at: daysAgo(1),
    },
  ];

  const selections: Selection[] = [
    {
      id: '88888888-8888-8888-8888-888888888801',
      group_id: groups[0].id,
      quotation_id: quotations[1].id,
      buyer_id: DEMO_USER_IDS.BUYER_PRIYA,
      dealer_id: dealers[1].id,
      connection_code: 'GD-ADV842',
      status: 'contacted',
      selected_at: daysAgo(1),
    },
  ];

  const sales: Sale[] = [
    {
      id: '99999999-0000-0000-0000-000000000001',
      selection_id: selections[0].id,
      group_id: groups[0].id,
      dealer_id: dealers[1].id,
      buyer_id: DEMO_USER_IDS.BUYER_PRIYA,
      final_sale_price: 2161000,
      booking_reference: 'INV-BLR-9042',
      status: 'completed',
      confirmed_by_dealer_at: daysAgo(1),
      created_at: daysAgo(1),
    },
  ];

  const referralFees: ReferralFee[] = [
    {
      id: 'rf-001',
      sale_id: sales[0].id,
      dealer_id: dealers[1].id,
      fee_amount: 18000,
      status: 'owed',
      due_date: daysFromNow(14),
      paid_at: null,
      created_at: daysAgo(1),
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      user_id: DEMO_USER_IDS.BUYER_AARAV,
      type: 'offer_phase_open',
      title: 'Offer Phase Open!',
      body: 'Creta SX(O) IVT — Bengaluru Batch #1 reached 20 buyers. 2 verified dealers have submitted quotations.',
      metadata: { group_id: groups[0].id },
      is_read: false,
      created_at: daysAgo(1),
    },
    {
      id: 'notif-2',
      user_id: DEMO_USER_IDS.BUYER_AARAV,
      type: 'new_offer',
      title: 'Best Offer Updated — Save ₹88,000',
      body: 'Advaith Hyundai Outer Ring Road quoted ₹21,61,000 on-road for Creta SX(O) IVT.',
      metadata: { group_id: groups[0].id, quotation_id: quotations[1].id },
      is_read: false,
      created_at: daysAgo(1),
    },
    {
      id: 'notif-3',
      user_id: DEMO_USER_IDS.BUYER_AARAV,
      type: 'deadline',
      title: 'Group Filling Fast (17 / 20 joined)',
      body: 'Nexon Fearless+ DCA — Bengaluru Batch #1 closes in 4 days. Only 3 spots left!',
      metadata: { group_id: groups[2].id },
      is_read: true,
      created_at: daysAgo(2),
    },
  ];

  return {
    users,
    cars,
    variants,
    dealers,
    groups,
    groupMembers,
    quotations,
    selections,
    sales,
    referralFees,
    notifications,
  };
}
