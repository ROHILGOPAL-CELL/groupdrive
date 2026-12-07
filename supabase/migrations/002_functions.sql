-- GroupDrive Triggers, Business Rule Guards, and Analytics Functions

-- Helper: Check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Helper: Check if current authenticated user owns a verified dealer profile
create or replace function public.current_dealer_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.dealers
  where user_id = auth.uid()
  limit 1;
$$;

-- 1. Enforce group join/leave rules & maintain current_members counter
create or replace function public.handle_group_membership_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group public.groups%rowtype;
  v_active_count integer;
begin
  select * into v_group
  from public.groups
  where id = coalesce(new.group_id, old.group_id)
  for update;

  if not found then
    raise exception 'Group not found';
  end if;

  if tg_op = 'INSERT' then
    if v_group.status <> 'forming' then
      raise exception 'Can only join groups that are currently forming';
    end if;
    if v_group.join_deadline < now() then
      raise exception 'Group join deadline has passed';
    end if;
  elsif tg_op = 'UPDATE' then
    -- Business rule: buyer can leave ONLY before the offer phase
    if old.status = 'active' and new.status = 'left' then
      if v_group.status <> 'forming' then
        raise exception 'Cannot leave group once the offer phase has started';
      end if;
      new.left_at = now();
    elsif old.status = 'left' and new.status = 'active' then
      if v_group.status <> 'forming' then
        raise exception 'Cannot rejoin group after the offer phase has started';
      end if;
      new.left_at = null;
      new.joined_at = now();
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_group_members_before
  before insert or update on public.group_members
  for each row execute function public.handle_group_membership_change();

create or replace function public.sync_group_member_count_and_milestones()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_id uuid;
  v_count integer;
  v_group public.groups%rowtype;
begin
  v_group_id := coalesce(new.group_id, old.group_id);

  select count(*) into v_count
  from public.group_members
  where group_id = v_group_id and status = 'active';

  update public.groups
  set current_members = v_count
  where id = v_group_id
  returning * into v_group;

  -- Automatically open offer_phase if min_members reached while forming
  if v_group.status = 'forming' and v_count >= v_group.min_members then
    update public.groups
    set status = 'offer_phase',
        offer_deadline = coalesce(offer_deadline, now() + interval '7 days')
    where id = v_group_id;

    -- Notify all active members in the group
    insert into public.notifications (user_id, type, title, body, metadata)
    select gm.user_id,
           'offer_phase_open',
           'Offer Phase Open!',
           v_group.title || ' reached ' || v_count || ' buyers. Dealerships are now submitting offers.',
           jsonb_build_object('group_id', v_group_id)
    from public.group_members gm
    where gm.group_id = v_group_id and gm.status = 'active';
  end if;

  return null;
end;
$$;

create trigger trg_group_members_after
  after insert or update or delete on public.group_members
  for each row execute function public.sync_group_member_count_and_milestones();

-- 2. Validate quotation eligibility (approved dealer, matching brand & city, group in offer_phase)
create or replace function public.validate_quotation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_status text;
  v_group_city text;
  v_car_brand text;
  v_dealer public.dealers%rowtype;
  v_group_title text;
begin
  select g.status, g.city, g.title, c.brand
  into v_group_status, v_group_city, v_group_title, v_car_brand
  from public.groups g
  join public.variants v on v.id = g.variant_id
  join public.cars c on c.id = v.car_id
  where g.id = new.group_id;

  if not found then
    raise exception 'Group not found';
  end if;

  if v_group_status <> 'offer_phase' then
    raise exception 'Quotations can only be submitted or edited during the offer phase';
  end if;

  select * into v_dealer from public.dealers where id = new.dealer_id;
  if not found or v_dealer.verification_status <> 'approved' then
    raise exception 'Only admin-approved dealerships can submit quotations';
  end if;

  if lower(v_dealer.brand) <> lower(v_car_brand) or lower(v_dealer.city) <> lower(v_group_city) then
    raise exception 'Dealer brand and city must match the group (% in %)', v_car_brand, v_group_city;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_quotations_validate
  before insert or update on public.quotations
  for each row execute function public.validate_quotation();

create or replace function public.notify_buyers_on_quotation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group_title text;
  v_dealer_name text;
begin
  if new.status <> 'active' then
    return null;
  end if;

  select title into v_group_title from public.groups where id = new.group_id;
  select dealership_name into v_dealer_name from public.dealers where id = new.dealer_id;

  insert into public.notifications (user_id, type, title, body, metadata)
  select gm.user_id,
         'new_offer',
         case when tg_op = 'INSERT' then 'New Dealer Quotation' else 'Updated Dealer Quotation' end,
         v_dealer_name || ' quoted ₹' || to_char(new.on_road_price, 'FM99,99,999') || ' on-road for ' || v_group_title,
         jsonb_build_object('group_id', new.group_id, 'quotation_id', new.id)
  from public.group_members gm
  where gm.group_id = new.group_id and gm.status = 'active';

  return null;
end;
$$;

create trigger trg_quotations_notify
  after insert or update on public.quotations
  for each row execute function public.notify_buyers_on_quotation();

-- 3. Generate referral fee ONLY when a sale is marked completed by the dealer
create or replace function public.handle_sale_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dealer public.dealers%rowtype;
  v_fee numeric(12, 2);
begin
  if new.status = 'completed' and (tg_op = 'INSERT' or old.status <> 'completed') then
    new.confirmed_by_dealer_at := coalesce(new.confirmed_by_dealer_at, now());

    select * into v_dealer from public.dealers where id = new.dealer_id;

    if v_dealer.referral_fee_type = 'percent' then
      v_fee := round((new.final_sale_price * v_dealer.referral_fee_value / 100.0)::numeric, 2);
    else
      v_fee := v_dealer.referral_fee_value;
    end if;

    insert into public.referral_fees (sale_id, dealer_id, fee_amount, status, due_date)
    values (new.id, new.dealer_id, v_fee, 'owed', now() + interval '15 days')
    on conflict (sale_id) do nothing;

    insert into public.notifications (user_id, type, title, body, metadata)
    values (
      new.buyer_id,
      'sale_completed',
      'Purchase Confirmed!',
      'Your purchase with ' || v_dealer.dealership_name || ' (Ref: ' || new.booking_reference || ') is marked completed.',
      jsonb_build_object('sale_id', new.id, 'group_id', new.group_id)
    );
  end if;

  return new;
end;
$$;

create trigger trg_sales_completion
  before insert or update on public.sales
  for each row execute function public.handle_sale_completion();

-- 4. RPC: Admin or system transitions a group to offer_phase or closed
create or replace function public.transition_group_status(p_group_id uuid, p_new_status text)
returns public.groups
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group public.groups%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Only admins can transition group status manually';
  end if;

  if p_new_status not in ('forming', 'offer_phase', 'closed', 'cancelled') then
    raise exception 'Invalid target group status: %', p_new_status;
  end if;

  update public.groups
  set status = p_new_status,
      offer_deadline = case
        when p_new_status = 'offer_phase' and offer_deadline is null then now() + interval '7 days'
        else offer_deadline
      end
  where id = p_group_id
  returning * into v_group;

  if not found then
    raise exception 'Group not found';
  end if;

  if p_new_status = 'offer_phase' then
    insert into public.notifications (user_id, type, title, body, metadata)
    select gm.user_id,
           'offer_phase_open',
           'Offer Phase Opened',
           v_group.title || ' is now open for dealership quotations!',
           jsonb_build_object('group_id', v_group.id)
    from public.group_members gm
    where gm.group_id = v_group.id and gm.status = 'active';
  end if;

  return v_group;
end;
$$;

-- 5. RPC: Buyer selects an offer and connects with dealership
create or replace function public.select_quotation(p_group_id uuid, p_quotation_id uuid)
returns public.selections
language plpgsql
security definer
set search_path = public
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_quote public.quotations%rowtype;
  v_group public.groups%rowtype;
  v_selection public.selections%rowtype;
  v_code text;
begin
  if v_buyer_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_group from public.groups where id = p_group_id;
  if not found or v_group.status <> 'offer_phase' then
    raise exception 'Group is not currently in offer phase';
  end if;

  if not exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = v_buyer_id and status = 'active'
  ) then
    raise exception 'You must be an active member of this group to select an offer';
  end if;

  select * into v_quote
  from public.quotations
  where id = p_quotation_id and group_id = p_group_id and status = 'active';
  if not found then
    raise exception 'Active quotation not found for this group';
  end if;

  v_code := 'GD-' || upper(substr(md5(random()::text || v_buyer_id::text || clock_timestamp()::text), 1, 6));

  insert into public.selections (group_id, quotation_id, buyer_id, dealer_id, connection_code, status)
  values (p_group_id, p_quotation_id, v_buyer_id, v_quote.dealer_id, v_code, 'selected')
  on conflict (group_id, buyer_id)
  do update set quotation_id = excluded.quotation_id,
                dealer_id = excluded.dealer_id,
                selected_at = now()
  returning * into v_selection;

  insert into public.notifications (user_id, type, title, body, metadata)
  values (
    v_buyer_id,
    'selection_confirmed',
    'Dealership Connected',
    'Show connection code ' || v_selection.connection_code || ' at the dealership to finalize your purchase.',
    jsonb_build_object('group_id', p_group_id, 'selection_id', v_selection.id, 'connection_code', v_selection.connection_code)
  );

  return v_selection;
end;
$$;

-- 6. RPC: Platform Analytics (groups formed, offers received, conversion rate, referral fees)
create or replace function public.get_platform_analytics()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with counts as (
    select
      (select count(*) from public.groups where status <> 'cancelled') as groups_formed,
      (select count(*) from public.groups where status = 'forming') as forming_groups,
      (select count(*) from public.groups where status = 'offer_phase') as offer_phase_groups,
      (select count(*) from public.groups where status = 'closed') as closed_groups,
      (select count(*) from public.quotations where status = 'active') as offers_received,
      (select count(*) from public.group_members where status = 'active') as total_group_members,
      (select count(*) from public.selections where status <> 'cancelled') as total_selections,
      (select count(*) from public.sales where status = 'completed') as completed_sales,
      (select coalesce(sum(fee_amount), 0) from public.referral_fees where status in ('owed', 'invoiced')) as referral_fees_owed,
      (select coalesce(sum(fee_amount), 0) from public.referral_fees where status = 'paid') as referral_fees_paid
  )
  select jsonb_build_object(
    'groups_formed', groups_formed,
    'forming_groups', forming_groups,
    'offer_phase_groups', offer_phase_groups,
    'closed_groups', closed_groups,
    'offers_received', offers_received,
    'total_group_members', total_group_members,
    'total_selections', total_selections,
    'completed_sales', completed_sales,
    'conversion_rate', case
      when total_group_members > 0 then round((completed_sales::numeric / total_group_members::numeric) * 100, 1)
      else 0
    end,
    'referral_fees_owed', referral_fees_owed,
    'referral_fees_paid', referral_fees_paid
  )
  from counts;
$$;
