-- GroupDrive Row-Level Security Policies

alter table public.users enable row level security;
alter table public.cars enable row level security;
alter table public.variants enable row level security;
alter table public.dealers enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.quotations enable row level security;
alter table public.selections enable row level security;
alter table public.sales enable row level security;
alter table public.referral_fees enable row level security;
alter table public.notifications enable row level security;

-- USERS
create policy "Users can view own profile or admin sees all"
  on public.users for select
  using (id = auth.uid() or public.is_admin());

create policy "Dealers can view buyers who selected their offer"
  on public.users for select
  using (
    exists (
      select 1 from public.selections s
      join public.dealers d on d.id = s.dealer_id
      where s.buyer_id = users.id and d.user_id = auth.uid()
    )
  );

create policy "Users can insert own profile"
  on public.users for insert
  with check (id = auth.uid());

create policy "Users can update own profile or admin updates any"
  on public.users for update
  using (id = auth.uid() or public.is_admin());

-- CARS & VARIANTS (publicly readable, admin-managed)
create policy "Anyone can view active cars"
  on public.cars for select
  using (is_active = true or public.is_admin());

create policy "Admin manages cars"
  on public.cars for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Anyone can view active variants"
  on public.variants for select
  using (is_active = true or public.is_admin());

create policy "Admin manages variants"
  on public.variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- DEALERS
create policy "Approved dealers are visible; owners & admins see own/all"
  on public.dealers for select
  using (verification_status = 'approved' or user_id = auth.uid() or public.is_admin());

create policy "Dealers can create own onboarding record"
  on public.dealers for insert
  with check (user_id = auth.uid());

create policy "Dealers update own profile or admin updates verification"
  on public.dealers for update
  using (user_id = auth.uid() or public.is_admin());

-- GROUPS
create policy "Anyone can view groups"
  on public.groups for select
  using (true);

create policy "Admin manages groups"
  on public.groups for all
  using (public.is_admin())
  with check (public.is_admin());

-- GROUP MEMBERS
create policy "Members see own memberships; admin sees all"
  on public.group_members for select
  using (user_id = auth.uid() or public.is_admin());

create policy "Buyers can join groups as themselves"
  on public.group_members for insert
  with check (user_id = auth.uid());

create policy "Buyers can update own membership (leave/rejoin before offer phase)"
  on public.group_members for update
  using (user_id = auth.uid() or public.is_admin());

-- QUOTATIONS
create policy "Group members, owning dealer, and admin can view quotations"
  on public.quotations for select
  using (
    public.is_admin()
    or dealer_id = public.current_dealer_id()
    or exists (
      select 1 from public.group_members gm
      where gm.group_id = quotations.group_id
        and gm.user_id = auth.uid()
        and gm.status = 'active'
    )
  );

create policy "Approved dealers can insert own quotation"
  on public.quotations for insert
  with check (dealer_id = public.current_dealer_id());

create policy "Approved dealers can update own quotation"
  on public.quotations for update
  using (dealer_id = public.current_dealer_id() or public.is_admin());

-- SELECTIONS
create policy "Buyers, matching dealers, and admins view selections"
  on public.selections for select
  using (
    buyer_id = auth.uid()
    or dealer_id = public.current_dealer_id()
    or public.is_admin()
  );

create policy "Buyers create own selection"
  on public.selections for insert
  with check (buyer_id = auth.uid());

create policy "Dealers/Buyers/Admin can update selection status"
  on public.selections for update
  using (
    buyer_id = auth.uid()
    or dealer_id = public.current_dealer_id()
    or public.is_admin()
  );

-- SALES
create policy "Buyers, matching dealers, and admins view sales"
  on public.sales for select
  using (
    buyer_id = auth.uid()
    or dealer_id = public.current_dealer_id()
    or public.is_admin()
  );

create policy "Dealers confirm and manage their own sales"
  on public.sales for all
  using (dealer_id = public.current_dealer_id() or public.is_admin())
  with check (dealer_id = public.current_dealer_id() or public.is_admin());

-- REFERRAL FEES
create policy "Dealers see own referral fees; admin manages all"
  on public.referral_fees for select
  using (dealer_id = public.current_dealer_id() or public.is_admin());

create policy "Admin updates referral fee settlement status"
  on public.referral_fees for update
  using (public.is_admin());

-- NOTIFICATIONS
create policy "Users read and mark own notifications"
  on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());

create policy "Users mark own notifications read"
  on public.notifications for update
  using (user_id = auth.uid());
