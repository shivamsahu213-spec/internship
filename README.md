# SynoStack Campus

**Learn. Build. Experience.**

Modern, mobile-first industrial internship, learning management, live-project workspace, and college partnership platform built with Next.js App Router, TypeScript, Tailwind CSS v4, Recharts, and Supabase PostgreSQL (RLS).

> **Positioning:** Bridge the gap between academic learning and real-world industry experience.

---

## Application Modes

1. **Demo Mode (default)** — Runs with seeded fictional data (`localStorage` persisted) without requiring Supabase or manual offline verification credentials. Displays a discreet `DEMO MODE` banner and enables the guided presentation launcher at `/demo`.
2. **Production Mode** — Activated by setting `NEXT_PUBLIC_APP_MODE=production` with valid Supabase URL/anon keys. Disables demo auth shortcuts and the `/demo` launcher, enforces Supabase Auth + server RBAC + PostgreSQL RLS.

---

## Quick Start (Windows / macOS / Linux)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Key Demo Routes
- Public Website: `/`
- Program Catalog (20 domains, 6 detailed curricula): `/programs`
- Guided Demo Launcher (5–7 min walkthrough): `/demo`
- Student Portal: `/student/dashboard` (or `/student/login`)
- College Principal Portal (SIET scoped): `/partner/dashboard` (hidden from public nav)
- Mentor Portal: `/mentor/dashboard` (hidden from public nav)
- Super Admin Console: `/admin/dashboard` (hidden from public nav)
- Public Certificate Verifier: `/verify-certificate?id=CSC-DEMO-2026-0001`

---

## Connected Demo Workflows

1. **Assessment → Unlocking Engine:** In `/student/assessments`, pass **Round 2 Specialization Quiz** (≥60%) → navigate to `/student/roadmap` to see **Month 3: Individual Full Stack Mini Project** unlock automatically.
2. **Student Task → Mentor Review:** In `/student/projects`, open `CQR-101` and submit a PR link → switch to `/mentor/reviews` → approve or request revision → check `/student/tasks` and `/admin/audit-logs`.
3. **Institutional Tenant Isolation:** In `/partner/dashboard`, only **SIET** students and ledger entries are displayed. DVCE and NST records remain hidden.
4. **Reset Snapshot:** Use the **Reset** button in the top Demo Mode bar (or `/demo`) to restore default seeded data.

---

## Architecture & Adapters

- `supabase/migrations/001_schema.sql` — 37 normalized PostgreSQL tables (UUID PKs, integer paise monetary columns, soft deletes, immutable ledger & audit triggers).
- `supabase/migrations/002_rls.sql` — Full Row Level Security policy matrix enforcing cross-college, cross-student, mentor, and admin isolation.
- `supabase/migrations/003_seed.sql` — Baseline roles, platform settings, and fictional colleges.
- `src/lib/payments/manual-adapter.ts` — Future manual offline verification integration hook (disabled in Demo Mode).
- `src/lib/code-execution/judge0-adapter.ts` — Safe isolated code execution adapter (never runs untrusted code on Next.js/Vercel server).
- `src/lib/ai/assistant-adapter.ts` — Future optional AI adapter with zero paid API requirement in Demo Mode.

---

## Scripts

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # next build
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/DEMO_WALKTHROUGH.md](docs/DEMO_WALKTHROUGH.md), and [docs/PRODUCTION_CHECKLIST.md](docs/PRODUCTION_CHECKLIST.md).
