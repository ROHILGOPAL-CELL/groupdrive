-- GroupDrive Initial Database Schema
-- Enables UUID generation and relational integrity for group car-buying marketplace

create extension if not exists "pgcrypto";

-- 1. USERS (Buyers, Dealers, Admins)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text not null unique,
  full_name text not null default '',
  role text not null default 'buyer' check (role in ('buyer', 'dealer', 'admin')),
  city text not null default 'Bengaluru',
  budget_min numeric(12, 2),
  budget_max numeric(12, 2),
  purchase_timeline text check (purchase_timeline in ('immediate', '1_3_months', '3_6_months')),
  qualification_status text not null default 'pending' check (qualification_status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CARS (Master models)
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  body_type text not null check (body_type in ('SUV', 'Sedan', 'Hatchback', 'EV', 'MPV')),
  fuel_types text[] not null default '{}',
  image_url text,
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (brand, model)
);

-- 3. VARIANTS (Trims per car model)
create table if not exists public.variants (
  id uuid primary key default gen_random_uuid(),
  car_id uuid not null references public.cars(id) on delete cascade,
  name text not null,
  fuel_type text not null,
  transmission text not null,
  base_ex_showroom numeric(12, 2) not null check (base_ex_showroom > 0),
  specs jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (car_id, name)
);

-- 4. DEALERS (Authorised dealerships)
create table if not exists public.dealers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  dealership_name text not null,
  brand text not null,
  city text not null,
  address text not null,
  contact_phone text not null,
  gst_number text,
  agreement_accepted boolean not null default false,
  referral_fee_type text not null default 'flat' check (referral_fee_type in ('flat', 'percent')),
  referral_fee_value numeric(12, 2) not null default 15000 check (referral_fee_value >= 0),
  verification_status text not null default 'pending' check (verification_status in ('pending', 'approved', 'suspended')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. GROUPS (Aggregated demand pools per variant and city)
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.variants(id) on delete restrict,
  city text not null,
  title text not null,
  target_members integer not null default 20 check (target_members > 0),
  min_members integer not null default 20 check (min_members > 0 and min_members <= target_members),
  current_members integer not null default 0 check (current_members >= 0),
  status text not null default 'forming' check (status in ('forming', 'offer_phase', 'closed', 'cancelled')),
  join_deadline timestamptz not null,
  offer_deadline timestamptz,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. GROUP_MEMBERS (Buyers participating in a group)
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'left')),
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  unique (group_id, user_id)
);

-- 7. QUOTATIONS (One active offer per dealer per group)
create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  dealer_id uuid not null references public.dealers(id) on delete cascade,
  ex_showroom_price numeric(12, 2) not null check (ex_showroom_price > 0),
  insurance_amount numeric(12, 2) not null default 0 check (insurance_amount >= 0),
  registration_amount numeric(12, 2) not null default 0 check (registration_amount >= 0),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  on_road_price numeric(12, 2) generated always as (
    ex_showroom_price + insurance_amount + registration_amount - discount_amount
  ) stored,
  notes text not null default '',
  valid_until timestamptz not null,
  status text not null default 'active' check (status in ('active', 'withdrawn', 'expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce business rule: A dealer can submit only one active quotation per group
create unique index if not exists uq_quotations_one_active_per_dealer_group
  on public.quotations (group_id, dealer_id)
  where status = 'active';

-- 8. SELECTIONS (Buyer selects a dealer offer and receives connection code)
create table if not exists public.selections (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  quotation_id uuid not null references public.quotations(id) on delete restrict,
  buyer_id uuid not null references public.users(id) on delete cascade,
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  connection_code text not null unique,
  status text not null default 'selected' check (status in ('selected', 'contacted', 'cancelled')),
  selected_at timestamptz not null default now(),
  unique (group_id, buyer_id)
);

-- 9. SALES (Dealer-confirmed purchase completions)
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  selection_id uuid not null unique references public.selections(id) on delete restrict,
  group_id uuid not null references public.groups(id) on delete restrict,
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  buyer_id uuid not null references public.users(id) on delete restrict,
  final_sale_price numeric(12, 2) not null check (final_sale_price > 0),
  booking_reference text not null,
  status text not null default 'pending_confirmation' check (status in ('pending_confirmation', 'completed', 'cancelled')),
  confirmed_by_dealer_at timestamptz,
  created_at timestamptz not null default now()
);

-- 10. REFERRAL_FEES (Created ONLY when a sale is confirmed completed by dealer)
create table if not exists public.referral_fees (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null unique references public.sales(id) on delete restrict,
  dealer_id uuid not null references public.dealers(id) on delete restrict,
  fee_amount numeric(12, 2) not null check (fee_amount >= 0),
  status text not null default 'owed' check (status in ('owed', 'invoiced', 'paid', 'waived')),
  due_date timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 11. NOTIFICATIONS (Milestones, new offers, deadlines)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('milestone', 'offer_phase_open', 'new_offer', 'deadline', 'selection_confirmed', 'sale_completed')),
  title text not null,
  body text not null,
  metadata jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Helpful query indexes
create index if not exists idx_groups_status_city on public.groups (status, city);
create index if not exists idx_group_members_user on public.group_members (user_id, status);
create index if not exists idx_quotations_group_active on public.quotations (group_id, on_road_price) where status = 'active';
create index if not exists idx_selections_dealer on public.selections (dealer_id, status);
create index if not exists idx_sales_dealer_status on public.sales (dealer_id, status);
create index if not exists idx_referral_fees_status on public.referral_fees (status, dealer_id);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read, created_at desc);

-- Enable Realtime on key tables
alter publication supabase_realtime add table public.groups;
alter publication supabase_realtime add table public.group_members;
alter publication supabase_realtime add table public.quotations;
alter publication supabase_realtime add table public.notifications;
