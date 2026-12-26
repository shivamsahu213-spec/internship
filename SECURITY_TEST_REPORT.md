# SynoStack Campus — Security Test Report (Phase 6B)

**Latest Code Checkpoint:** `eeec0f0` + Phase 6B hardening  
**Environment Audited:** Live Supabase (`ulyztryastjtkgmlrygn`) + GitHub API + codebase static inspection  
**No destructive tests were executed in production.**

---

## 1. Critical Open Blockers (P0 — Must Fix Before Public Launch)

| ID | Severity | Finding | Evidence | Required Action |
| --- | :---: | --- | --- | --- |
| **SEC-P0-1** | **CRITICAL** | **GitHub Repository is PUBLIC — Answer Banks Exposed** | `GET https://api.github.com/repos/shivamsahu213-spec/internship` → `private: false, visibility: "public"`. `raw.githubusercontent.com/.../content/academic/full-stack-web-development/questions-bank.mjs` → **HTTP `200`**. All 600 MCQ answers & 180 viva answers are publicly downloadable! | **Immediately change GitHub repository visibility to Private** in GitHub Settings. Do not publish public links to `content/academic/`. |
| **SEC-P0-2** | **CRITICAL** | **Supabase Service-Role Key Previously Shared in Chat** | Key was pasted in plaintext during Phase 2. | **Rotate `SUPABASE_SERVICE_ROLE_KEY`** in Supabase Dashboard → Project Settings → API and update Vercel & `.env.local` before launch. |
| **SEC-P0-4** | **CRITICAL** | **`activate_enrollment_idempotent` Callable by `anon` (LIVE)** | Phase 6C non-destructive test: `POST /rest/v1/rpc/activate_enrollment_idempotent` with public `anon` key returned **`HTTP 200` (`Enrollment not found`)** instead of `401/403`! *(By contrast, `publish_program_version` properly returned `HTTP 401 / 42501 permission denied`.)* | **Immediately apply `supabase/migrations/009_concurrency_and_integrity_guards.sql`** (revokes `public/anon/authenticated`, adds internal `super_admin` check, batch `FOR UPDATE` lock, refund `CHECK`, and single-current-version index). |
| **SEC-P0-3** | **HIGH** | **Distributed Rate Limit Backend Not Yet Configured** | `/api/auth/register`, `/api/public/inquiries`, `/api/public/verify-certificate`, and `/api/colleges/validate` now use `src/lib/rate-limit.ts` (trusting `x-vercel-forwarded-for`), which runs Upstash Redis REST atomically once env vars exist, otherwise falls back to process-local memory. | Add **free-tier Upstash Redis** (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) OR enable **Vercel WAF** rate rules + Supabase Auth rate limits. |

---

## 2. Verified Passing Controls

| Control | Test Performed | Result |
| --- | --- | :---: |
| **Draft `v2` RLS Isolation (Authenticated Student JWT)** | Temporary synthetic student JWT queried `program_versions`, `curriculum_months`, `modules`, `lessons`, `assessments (v2)`, `projects (v2)`, `assessment_answer_keys`, `audit_logs` directly via PostgREST. Temp user deleted afterward (`0` residual rows). | **8 / 8 PASS (`HTTP 200, rows=0`)** |
| **Answer-Key Column Separation** | Checked all 780 `v2` questions (`600` R1 + `180` R6) in `questions` table for non-empty `correct_indices` or `sample_answer`. | **PASS (`leaked = 0`)** |
| **R1 MCQ Guess-Bias Vulnerability** | Fixed `83–99%` Option B bias across all 600 MCQs; verified live Supabase `assessment_answer_keys`. | **PASS (`[25, 25, 25, 25]` × 6)** |
| **Unverified Email Access Guard** | `/api/student/{learning,assessments}` return `403` when `email_confirmed_at` is null; `/api/admin/enrollments/activate` returns `409`. | **CODE VERIFIED** |
| **Enrollment Version Pinning & Readiness Gate** | `checkProgramReadiness` enforced independently on `/api/admin/programs` (`409`), `/api/auth/register` (EOI fallback), and `/api/admin/enrollments/activate` (`409`). | **CODE VERIFIED** |
| **Payment Verification Concurrency Guard** | Added check in `PATCH /api/admin/payments` rejecting duplicate `Verified → Verified` transitions (`409`) and `refund > received` (`400`). | **CODE VERIFIED** |
| **Public Endpoint Rate Limiting** | Wired `src/lib/rate-limit.ts` onto `/api/auth/register` (25/15m campus-NAT friendly), `/api/public/inquiries` (10/15m), `/api/public/verify-certificate` (30/5m), `/api/colleges/validate` (30/5m). | **CODE VERIFIED** |
| **No Payment Gateways / Confidential Leaks** | Grep scan across all 6 academic packages for `CafeQR`, `CynoStack`, `Razorpay`, `Stripe`, `PayPal`, `Cashfree`, `PayU`. | **PASS (`0` hits)** |

---

## 4. Migration `012` Live Baseline JWT Test Results (2026-12-26)

Executed via `test_013_matrix.mjs` using 3 temporary synthetic accounts (deleted afterward, `0` residual rows):

| Test | Live Result (`012` Baseline) | Status | Notes |
| --- | --- | :---: | --- |
| T1: Active student updates permitted field (`bio`) | `HTTP 200` (updated cleanly, no recursion) | **PASS** | `013` removes inline subquery completely |
| T2: Student attempts `role_code` escalation | `HTTP 403 / 42501` | **PASS** | `013` adds trigger lock on `role_code`, `role_id`, `email`, etc. |
| T3: Student attempts `account_status` change | `HTTP 403 / 42501` | **PASS** | `013` adds trigger lock |
| T4: Disabled student reads own profile | **`HTTP 200` (row returned!)** | **FAIL → Fix Ready (`013`)** | `profiles_self_read` lacked `is_active_user()` |
| T5: Ordinary student fabricates `audit_log` | `HTTP 403 / 42501` | **PASS** | `013` removes non-admin insert entirely + blocks `UPDATE` |
| T6: Active admin reads `audit_logs` | `HTTP 200, rows=1` | **PASS** | Preserved |
| T7: Disabled student attempts self-reactivation | `HTTP 200, []` (`0` rows changed) | **PASS** | Confirmed status stayed `Disabled` |
| Mentor / Task assignment negative tests | Pending staging users + `013` applied | **PENDING** | Re-run after `013` is applied & staging ready |

## 3. Not Yet Tested (Requires Isolated Staging Supabase Project)

Because no separate staging Supabase credentials (`synostack-campus-staging`) have been supplied yet, the following **multi-user authenticated browser/API tests were intentionally NOT run against production**:
- Student A reading Student B's enrolled lessons, attempts, submissions, or private storage files.
- College A principal reading College B's students, ledger, or attendance reports.
- Mentor A reviewing/grading students assigned exclusively to Mentor B.
- Suspended account session revocation mid-flight.
- Concurrent race-condition stress tests (`2` simultaneous enrollments filling the final batch seat; `2` simultaneous payment verifications).
- Live certificate issuance, public verification, and revocation lifecycle.
- Production email delivery (confirmation, password reset, mentor/college invites).

Complete staging setup steps are included in [PRODUCTION_DEPLOYMENT_GUIDE.md](file:///d:/Internship/PRODUCTION_DEPLOYMENT_GUIDE.md).
