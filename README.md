# GroupDrive

Group car-buying marketplace consisting of a **Buyer Mobile App** (React Native / Expo) and a **Dealer Dashboard & Admin Panel** (Next.js) backed by a unified **Supabase** (PostgreSQL + Auth + Realtime + RLS) backend and shared domain package (`@groupdrive/shared`).

## Workspace Layout

- `packages/shared` — Shared TypeScript domain types, Zod schemas, on-road pricing & quotation ranking math, business rule guards, and Vitest test suite.
- `apps/mobile` — Buyer mobile app (Expo Router + React Native + Expo Web support).
- `apps/web` — Next.js App Router web app hosting the **Dealer Dashboard** (`/dealer/*`) and **Admin Panel** (`/admin/*`).
- `supabase/` — SQL migrations (`001_schema.sql`, `002_functions.sql`, `003_rls.sql`), `seed.sql`, and `config.toml` with pilot test OTP numbers.

## Quick Start (Interactive Pilot Store — Zero Config)

Both `apps/web` and `apps/mobile` ship with a stateful pilot store pre-seeded with realistic Bengaluru data so every Buyer, Dealer, and Admin workflow works immediately without external keys.

```bash
pnpm install
pnpm test          # Run shared business-rule & pricing unit tests
pnpm dev:web       # Start Dealer Dashboard & Admin Panel on http://localhost:3000
pnpm dev:mobile    # Start Buyer App (Expo / Expo Go / Expo Web)
```

## Connecting Live Supabase

1. Create a Supabase project (or start locally with `supabase start`).
2. Apply migrations in `supabase/migrations/` and run `supabase/seed.sql`.
3. Set environment variables:
   - `apps/web/.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL=...`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
   - `apps/mobile/.env`:
     - `EXPO_PUBLIC_SUPABASE_URL=...`
     - `EXPO_PUBLIC_SUPABASE_ANON_KEY=...`
