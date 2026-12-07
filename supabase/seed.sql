-- GroupDrive Pilot Seed Data (Bengaluru, INR)
-- Safe to run on fresh local or cloud Supabase database

-- Seed auth.users for demo buyers, dealers, and admin
insert into auth.users (id, instance_id, aud, role, email, phone, encrypted_password, email_confirmed_at, phone_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('11111111-1111-1111-1111-111111111101', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'aarav.buyer@groupdrive.dev', '+919876543210', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('11111111-1111-1111-1111-111111111102', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'priya.buyer@groupdrive.dev', '+919876543211', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('22222222-2222-2222-2222-222222222201', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'trident.hyundai@groupdrive.dev', '+919876543221', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('22222222-2222-2222-2222-222222222202', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'advaith.hyundai@groupdrive.dev', '+919876543222', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('22222222-2222-2222-2222-222222222203', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'keymotors.tata@groupdrive.dev', '+919876543223', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('22222222-2222-2222-2222-222222222204', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bimal.maruti@groupdrive.dev', '+919876543224', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now()),
  ('99999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@groupdrive.dev', '+919876543299', '$2a$10$demo', now(), now(), '{"provider":"phone","providers":["phone"]}', '{}', now(), now())
on conflict (id) do nothing;

-- Public users
insert into public.users (id, phone, full_name, role, city, budget_min, budget_max, purchase_timeline, qualification_status)
values
  ('11111111-1111-1111-1111-111111111101', '+919876543210', 'Aarav Sharma', 'buyer', 'Bengaluru', 1400000, 2000000, 'immediate', 'verified'),
  ('11111111-1111-1111-1111-111111111102', '+919876543211', 'Priya Nair', 'buyer', 'Bengaluru', 1100000, 1600000, '1_3_months', 'pending'),
  ('22222222-2222-2222-2222-222222222201', '+919876543221', 'Rohan Kulkarni (Trident Hyundai)', 'dealer', 'Bengaluru', null, null, null, 'verified'),
  ('22222222-2222-2222-2222-222222222202', '+919876543222', 'Sneha Rao (Advaith Hyundai)', 'dealer', 'Bengaluru', null, null, null, 'verified'),
  ('22222222-2222-2222-2222-222222222203', '+919876543223', 'Vikram Hegde (Key Motors Tata)', 'dealer', 'Bengaluru', null, null, null, 'verified'),
  ('22222222-2222-2222-2222-222222222204', '+919876543224', 'Meera Joshi (Bimal Nexa)', 'dealer', 'Bengaluru', null, null, null, 'verified'),
  ('99999999-9999-9999-9999-999999999999', '+919876543299', 'GroupDrive Ops Admin', 'admin', 'Bengaluru', null, null, null, 'verified')
on conflict (id) do nothing;

-- Cars
insert into public.cars (id, brand, model, body_type, fuel_types, image_url, description)
values
  ('33333333-3333-3333-3333-333333333301', 'Hyundai', 'Creta', 'SUV', array['Petrol', 'Diesel'], 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=900&q=80', 'India''s bestselling mid-size SUV with ADAS Level 2 and panoramic sunroof.'),
  ('33333333-3333-3333-3333-333333333302', 'Tata', 'Nexon', 'SUV', array['Petrol', 'Diesel', 'EV'], 'https://images.unsplash.com/photo-1549317661-bd82d8ce0db2?w=900&q=80', '5-star Global NCAP compact SUV with connected tech and bold styling.'),
  ('33333333-3333-3333-3333-333333333303', 'Maruti Suzuki', 'Grand Vitara', 'SUV', array['Petrol', 'Hybrid'], 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900&q=80', 'Strong-hybrid efficiency meets AllGrip AWD capability.'),
  ('33333333-3333-3333-3333-333333333304', 'Mahindra', 'XUV700', 'SUV', array['Petrol', 'Diesel'], 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900&q=80', 'Flagship 7-seater performance SUV with dual HD superscreens.')
on conflict (id) do nothing;

-- Variants
insert into public.variants (id, car_id, name, fuel_type, transmission, base_ex_showroom, specs)
values
  ('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333301', 'SX(O) 1.5 Petrol IVT', 'Petrol', 'Automatic (IVT)', 1874000, '{"mileage":"17.4 kmpl","seats":5,"safety":"6 Airbags + ADAS"}'),
  ('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333301', 'SX Tech 1.5 Petrol MT', 'Petrol', 'Manual', 1602000, '{"mileage":"17.4 kmpl","seats":5,"safety":"6 Airbags"}'),
  ('44444444-4444-4444-4444-444444444403', '33333333-3333-3333-3333-333333333302', 'Fearless+ S Petrol DCA', 'Petrol', 'Automatic (DCA)', 1470000, '{"mileage":"17.0 kmpl","seats":5,"safety":"5-Star NCAP"}'),
  ('44444444-4444-4444-4444-444444444404', '33333333-3333-3333-3333-333333333302', 'Creative+ 1.5 Diesel MT', 'Diesel', 'Manual', 1320000, '{"mileage":"23.2 kmpl","seats":5,"safety":"5-Star NCAP"}'),
  ('44444444-4444-4444-4444-444444444405', '33333333-3333-3333-3333-333333333303', 'Alpha+ Strong Hybrid e-CVT', 'Hybrid', 'Automatic (e-CVT)', 1993000, '{"mileage":"27.97 kmpl","seats":5,"safety":"6 Airbags"}'),
  ('44444444-4444-4444-4444-444444444406', '33333333-3333-3333-3333-333333333304', 'AX7 Luxury Pack Diesel AT', 'Diesel', 'Automatic (TC)', 2499000, '{"mileage":"16.5 kmpl","seats":7,"safety":"5-Star NCAP + ADAS"}')
on conflict (id) do nothing;

-- Dealers
insert into public.dealers (id, user_id, dealership_name, brand, city, address, contact_phone, gst_number, agreement_accepted, referral_fee_type, referral_fee_value, verification_status, verified_at)
values
  ('55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222201', 'Trident Hyundai Indiranagar', 'Hyundai', 'Bengaluru', '100 Feet Road, Indiranagar, Bengaluru 560038', '+91 80 4112 8800', '29AAACT1234F1Z5', true, 'flat', 18000, 'approved', now() - interval '20 days'),
  ('55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222202', 'Advaith Hyundai Outer Ring Road', 'Hyundai', 'Bengaluru', 'Bellandur Gate, ORR, Bengaluru 560103', '+91 80 4099 7700', '29AAACA5678G1Z2', true, 'flat', 18000, 'approved', now() - interval '18 days'),
  ('55555555-5555-5555-5555-555555555503', '22222222-2222-2222-2222-222222222203', 'Key Motors Tata Koramangala', 'Tata', 'Bengaluru', 'Hosur Main Road, Koramangala, Bengaluru 560095', '+91 80 4221 9900', '29AAACK9012H1Z9', true, 'percent', 1.25, 'approved', now() - interval '15 days'),
  ('55555555-5555-5555-5555-555555555504', '22222222-2222-2222-2222-222222222204', 'Bimal Nexa Whitefield', 'Maruti Suzuki', 'Bengaluru', 'ITPL Main Road, Whitefield, Bengaluru 560066', '+91 80 4330 5500', '29AAACB3456J1Z1', true, 'flat', 15000, 'pending', null)
on conflict (id) do nothing;

-- Groups
insert into public.groups (id, variant_id, city, title, target_members, min_members, current_members, status, join_deadline, offer_deadline, created_by)
values
  ('66666666-6666-6666-6666-666666666601', '44444444-4444-4444-4444-444444444401', 'Bengaluru', 'Creta SX(O) IVT — Bengaluru Batch #1', 20, 20, 20, 'offer_phase', now() - interval '2 days', now() + interval '5 days', '99999999-9999-9999-9999-999999999999'),
  ('66666666-6666-6666-6666-666666666602', '44444444-4444-4444-4444-444444444402', 'Bengaluru', 'Creta SX Tech MT — Bengaluru Batch #2', 20, 20, 14, 'forming', now() + interval '9 days', null, '99999999-9999-9999-9999-999999999999'),
  ('66666666-6666-6666-6666-666666666603', '44444444-4444-4444-4444-444444444403', 'Bengaluru', 'Nexon Fearless+ DCA — Bengaluru Batch #1', 20, 20, 17, 'forming', now() + interval '4 days', null, '99999999-9999-9999-9999-999999999999'),
  ('66666666-6666-6666-6666-666666666604', '44444444-4444-4444-4444-444444444405', 'Bengaluru', 'Grand Vitara Hybrid — Bengaluru Batch #1', 20, 20, 8, 'forming', now() + interval '14 days', null, '99999999-9999-9999-9999-999999999999')
on conflict (id) do nothing;

-- Group membership for demo buyer Aarav in the offer_phase Creta group & forming Nexon group
insert into public.group_members (group_id, user_id, status)
values
  ('66666666-6666-6666-6666-666666666601', '11111111-1111-1111-1111-111111111101', 'active'),
  ('66666666-6666-6666-6666-666666666603', '11111111-1111-1111-1111-111111111101', 'active')
on conflict (group_id, user_id) do nothing;

-- Restore seeded current_members counts (since only 1 demo auth user joined directly above)
update public.groups set current_members = 20 where id = '66666666-6666-6666-6666-666666666601';
update public.groups set current_members = 14 where id = '66666666-6666-6666-6666-666666666602';
update public.groups set current_members = 17 where id = '66666666-6666-6666-6666-666666666603';
update public.groups set current_members = 8  where id = '66666666-6666-6666-6666-666666666604';

-- Quotations for Creta SX(O) IVT offer_phase group
insert into public.quotations (id, group_id, dealer_id, ex_showroom_price, insurance_amount, registration_amount, discount_amount, notes, valid_until, status)
values
  ('77777777-7777-7777-7777-777777777701', '66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555501', 1874000, 62000, 318500, 65000, 'Includes 3-year zero-dep insurance, mud flaps & 3D mats.', now() + interval '5 days', 'active'),
  ('77777777-7777-7777-7777-777777777702', '66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555502', 1874000, 56500, 318500, 88000, 'Priority 14-day delivery + complimentary 5-year extended warranty.', now() + interval '5 days', 'active')
on conflict (id) do nothing;
