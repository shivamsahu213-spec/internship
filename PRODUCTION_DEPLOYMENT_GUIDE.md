# SynoStack Campus — Staging & Production Deployment Guide

## 1. Environment Variables Checklist

Configure these in **Vercel Project Settings** (and local `.env.local`, strictly gitignored):

```env
APP_MODE=production
NEXT_PUBLIC_APP_MODE=production
NEXT_PUBLIC_APP_URL=https://<your-production-domain>
NEXT_PUBLIC_SITE_URL=https://<your-production-domain>

# Supabase (separate projects for Staging vs Production!)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>

# Recommended free-tier distributed rate limiting across Vercel serverless instances
UPSTASH_REDIS_REST_URL=https://<your-db>.upstash.io
UPSTASH_REDIS_REST_TOKEN=<your-upstash-token>

# Pricing defaults (integer paise — configurable in /admin/settings)
NEXT_PUBLIC_DEFAULT_PROGRAM_FEE_PAISE=600000
NEXT_PUBLIC_DEFAULT_COMPANY_ALLOCATION_PAISE=500000
NEXT_PUBLIC_DEFAULT_INSTITUTION_ALLOCATION_PAISE=100000
NEXT_PUBLIC_DEFAULT_DURATION_MONTHS=6
```

> **Never expose `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` variables, client components, git commits, or chat messages.**

## 2. Setting Up Isolated Staging (`synostack-campus-staging`)

1. Create a **separate Supabase project** named `synostack-campus-staging` (do NOT share keys, storage, or auth with production).
2. Run migrations in order in Staging SQL Editor:
   - `001_schema.sql`
   - `002_rls.sql`
   - `004_phase2_manual_payments_statuses_storage.sql`
   - `005_phase3_inquiries_and_templates.sql`
   - `007_academic_version_isolation.sql`
   - `008_academic_review_workflow.sql`
   *(Skip `003_seed.sql` or run strictly in staging only — never insert fake colleges/students into production! Skip `006_cleanup_demo_colleges_PREVIEW_ONLY.sql`.)*
3. Seed the 6 legitimate academic packages pointing `.env.local` temporarily to staging:
   ```powershell
   node scripts/seed-academic-program.mjs content/academic/full-stack-web-development
   node scripts/seed-academic-program.mjs content/academic/salesforce-development
   node scripts/seed-academic-program.mjs content/academic/software-testing-qa
   node scripts/seed-academic-program.mjs content/academic/artificial-intelligence
   node scripts/seed-academic-program.mjs content/academic/data-analytics
   node scripts/seed-academic-program.mjs content/academic/digital-marketing
   ```
4. Create a Vercel Preview/Staging environment linked to the staging Supabase credentials and run all multi-role browser E2E tests (Student A/B, College A/B, Mentor A/B, Super Admin, payments, certificates).

## 3. Supabase Auth SMTP & Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://<your-production-domain>`
- **Redirect URLs:**
  - `https://<your-production-domain>/**`
  - `https://<your-staging-domain>/**` (staging project only)

In **Supabase Dashboard → Project Settings → Authentication → SMTP Settings**:
- Enable **Custom SMTP** using a verified domain provider (e.g., Resend / Postmark / Brevo / SES) with SPF, DKIM, and DMARC configured on your sending domain.
- Send **actual live test emails** confirming: Signup Confirmation, Password Reset, and Admin/Mentor/College Invitations before claiming email delivery works.

## 4. Production-Grade Rate Limiting Options

`src/lib/rate-limit.ts` is wired onto `/api/auth/register` (`25/15m` campus-NAT friendly), `/api/public/inquiries` (`10/15m`), `/api/public/verify-certificate` (`30/5m`), and `/api/colleges/validate` (`30/5m`).
- **Option A (Recommended, ₹0 free tier start):** **Upstash Redis REST** — zero npm packages needed; set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to activate atomic distributed rate limiting automatically across all Vercel serverless regions.
- **Option B:** **Vercel WAF Rate Limiting** (plan-dependent; check pricing before enabling).
- **Option C:** **Supabase Auth built-in rate limits** (always enabled as a complementary layer for login/signup/password-reset endpoints).

## 5. Immediate Security Actions Before Launch
1. Set GitHub repository `shivamsahu213-spec/internship` to **Private** immediately (currently **Public**, exposing raw `content/academic/*/questions-bank.mjs` answer banks!).
2. **Rotate `SUPABASE_SERVICE_ROLE_KEY`** (previously shared in Phase 2 chat) and update Vercel + `.env.local`.
3. Apply `supabase/migrations/008_academic_review_workflow.sql` on Production Supabase.
4. Enable **Database Backups / PITR** per Supabase hosting tier before commercial launch.
5. Verify Vercel production deployment serves HTTPS, `/robots.txt`, `/sitemap.xml`, empty login forms, zero Demo Mode badges, and zero `404` images.
