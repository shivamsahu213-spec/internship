# SynoStack Campus — Launch Readiness Report (Phase 6B)

**Recommendation:** **HOLD — Not Ready for Unrestricted Public Paid Enrollment Yet**  
**Reason:** Core architecture, 6 complete `v2` Draft curricula, version isolation, readiness gates, image assets (`38/38`), and rate-limit adapter are built — **but critical security, staging E2E, human academic review, and operational prerequisites remain open.**

---

## Readiness Scorecard

| Area | Status | Evidence / Blocker |
| --- | :---: | --- |
| **Core Academic Content (`6` Programs, `v2` Draft)** | **READY FOR HUMAN QA** | `432` lessons, `144` weeks, `144` assignments, `36` rounds, `600` balanced MCQs (`[25,25,25,25]` × 6), `180` viva Qs, `24` project templates, `108` tasks. `0` forbidden terms. |
| **Academic Review & Publication Workflow** | **LIVE (`008`)** | Migration `008_academic_review_workflow.sql` confirmed **LIVE**; `publish_program_version` blocks `anon` (`401`). Re-run updated `008` for internal `super_admin` check. |
| **DB Concurrency & RPC Security (`009`)** | **BLOCKED (P0)** | Live test proved `activate_enrollment_idempotent` accepts `anon` calls (`HTTP 200`). **Apply `009_concurrency_and_integrity_guards.sql` immediately.** |
| **Version Isolation & Draft RLS** | **VERIFIED (`8/8 PASS`)** | Authenticated student JWT sees `0` Draft `v2` rows, `0` answer keys, `0` audit logs. `0` leaked answers in `questions`. |
| **GitHub Repo Visibility (Answer Banks)** | **BLOCKED (P0)** | Repo is currently **PUBLIC** — `raw.githubusercontent.com` exposes all 600 MCQ + 180 viva answers! Make **Private** immediately. |
| **Service-Role Key Rotation** | **BLOCKED (P0)** | Key shared in Phase 2 chat must be rotated in Supabase + Vercel + `.env.local`. |
| **Distributed Rate Limiting** | **PARTIAL** | Adapter (`src/lib/rate-limit.ts`) wired on all 4 public endpoints; configure free-tier **Upstash Redis** or **Vercel WAF** for multi-instance enforcement. |
| **Staging Supabase & Full Browser E2E** | **BLOCKED (Credentials)** | Need separate `synostack-campus-staging` Supabase URL/keys to execute full multi-role write tests without touching production. |
| **Email Delivery (SMTP)** | **BLOCKED (Config)** | Configure custom SMTP in Supabase Auth + verify confirmation, reset, and invite emails live. |
| **Program Operational Readiness (`0/20`)** | **HOLD (Safe)** | All 20 programs show `status=Active`, **but `0` batches exist & `v2` is Draft** — server-side gate blocks paid enrollment safely (EOI fallback active). |
| **Website Photography** | **READY (`38/38`)** | All 38 approved `.webp` images exist on disk under `public/images/`. |
| **Legacy Fictional Colleges** | **AWAITING APPROVAL** | **`SIET2026` has 1 live enrollment (`ENR-2026-F8660732`) — DO NOT DELETE.** Only `DVCE2026`, `NST2026`, `KWEC2026` have `0` dependencies. |
| **Legal Policy Review** | **PENDING** | Review `/privacy`, `/terms`, and `/refund-policy` with qualified legal counsel before accepting fees. |

---

## Exact Launch Sequence (Go / No-Go Checklist)

1. Set GitHub repository `shivamsahu213-spec/internship` to **Private** (P0).
2. Rotate `SUPABASE_SERVICE_ROLE_KEY` in Supabase & update Vercel + `.env.local` (P0).
3. Apply `supabase/migrations/008_academic_review_workflow.sql` in Supabase SQL Editor.
4. Provide isolated **staging Supabase credentials** → run full multi-role browser & security E2E tests (student↔student, college↔college, mentor↔mentor, payments, certificates).
5. Configure **Supabase Auth custom SMTP** + verify production redirect URLs.
6. Configure **Upstash Redis free tier** (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) or **Vercel WAF** rate-limit rules.
7. Complete **human SME academic review** of priority program(s) in `/admin/curriculum`, approve & publish transactionally.
8. Create real **mentor accounts**, **batches with capacity > 0**, and approve deletion of unused legacy colleges (`DVCE2026`, `NST2026`, `KWEC2026` only).
9. Confirm legal sign-off on Terms/Privacy/Refund policies, then verify Vercel production env vars (`APP_MODE=production`, `NEXT_PUBLIC_APP_MODE=production`, HTTPS, sitemap, robots) before opening controlled enrollment.
