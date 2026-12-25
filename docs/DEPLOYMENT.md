# Deployment Guide — GitHub & Vercel

## 1. Local Verification
```bash
npm run typecheck
npm run lint
npm run build
```

## 2. Create a Fresh GitHub Repository
Do NOT push into existing CafeQR or CynoStack repositories.
```bash
git init
git add .
git commit -m "feat: initial CynoStack Campus platform and interactive demo"
git branch -M main
git remote add origin https://github.com/<your-org>/cynostack-campus.git
git push -u origin main
```

## 3. Deploy to Vercel (Demo Preview)
1. Import the new `cynostack-campus` GitHub repository in Vercel.
2. Framework preset: **Next.js**.
3. Environment variables for Demo Mode:
   - `NEXT_PUBLIC_APP_MODE=demo`
   - `NEXT_PUBLIC_PAYMENTS_ENABLED=false`
   - `NEXT_PUBLIC_DEFAULT_PROGRAM_FEE_PAISE=600000`
   - `NEXT_PUBLIC_DEFAULT_COMPANY_ALLOCATION_PAISE=500000`
   - `NEXT_PUBLIC_DEFAULT_INSTITUTION_ALLOCATION_PAISE=100000`
   - `NEXT_PUBLIC_DEFAULT_DURATION_MONTHS=6`
4. Click **Deploy** and verify `/`, `/programs`, `/demo`, `/partner/dashboard`, `/student/dashboard`, `/mentor/reviews`, and `/admin/dashboard`.

## 4. Supabase Database Setup (For Production Mode)
1. Create a Supabase project.
2. Run SQL files in order inside the Supabase SQL Editor (or via Supabase CLI):
   1. `supabase/migrations/001_schema.sql`
   2. `supabase/migrations/002_rls.sql`
   3. `supabase/migrations/003_seed.sql`
3. Configure Vercel environment variables:
   - `NEXT_PUBLIC_APP_MODE=production`
   - `NEXT_PUBLIC_SUPABASE_URL=<your-project-url>`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>`
4. Keep `NEXT_PUBLIC_PAYMENTS_ENABLED=false` until Razorpay KYC, legal terms, refund policies, and signed webhooks are tested.
