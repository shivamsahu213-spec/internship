# SynoStack Campus — Final Launch Blocker Closure Report

**Repository:** `https://github.com/shivamsahu213-spec/internship.git`  
**Verified Checkpoint:** `0966d6a` (+ `012_lock_profile_status_self_update.sql`)  
**Controlled Pilot Readiness Verdict:** **`BLOCKED` (Security hardened inside Supabase, but GitHub privacy, key rotation, staging E2E, SMTP, and live Vercel audit remain open.)**

---

## 1. Verified Passed Requirements (`PASS`)

- **Migrations `008`, `009`, `010`, `011` CONFIRMED LIVE on Supabase (`ulyztryastjtkgmlrygn`).**
- **All 7 Database RPCs Block Anonymous Access (`HTTP 401 / 42501 permission denied`):**
  - `activate_enrollment_idempotent`, `publish_program_version`, `current_user_role`, `is_super_admin`, `user_college_ids`, `mentor_batch_ids`, `mentor_project_ids`.
- **Active vs Suspended vs Disabled Authenticated JWT RLS (`PASS`):**
  - `Active` → `is_super_admin=true`, `auditLogs=1`
  - `Suspended` → `is_super_admin=false`, `auditLogs=0`
  - `Disabled` → `is_super_admin=false`, `auditLogs=0`
  - *(Temp test user deleted cleanly — `0` residual rows.)*
- **Draft `v2` Content & Answer-Key Isolation (`PASS — 8/8`):** Ordinary student JWT reads `0` rows from all Draft `v2` tables, `assessment_answer_keys`, and `audit_logs`; `0` leaked answers in `questions`; R1 MCQ answer distribution verified **`[25, 25, 25, 25]`** across all 6 programs.
- **All 4 Fictional College Registration Links Closed (`011` LIVE):** `SIET2026`, `DVCE2026`, `NST2026`, `KWEC2026` all report `registration_link_active = false` (enforced server-side with `400`/`403`).
- **Pre-Flight Constraints & Preserved Enrollments (`PASS`):** `0` duplicate `is_current=true` versions; `0` `refund > received` violations; `ENR-2026-1B047FB7` and `ENR-2026-F8660732` preserved untouched.
- **Build, Bundle & Secret Hygiene (`PASS`):** `npm run build` (`94/94` routes, exit `0`), `STATIC_MAPS=0 | LEAK_HITS=0`, `0` tracked `.env` files, `0` committed keys in git history, `0` prohibited marketing claims in `src/app/(public)/`, `38/38` approved `.webp` images present on disk.

---

## 2. Failed Requirements (`FAIL`)

- **GitHub Repository Visibility & Raw Answer Exposure:** `GET https://api.github.com/repos/shivamsahu213-spec/internship` still returns `private: false, visibility: "public"`. `raw.githubusercontent.com/.../questions-bank.mjs` still returns **`HTTP 200`**. Previously exposed 600 MCQ / 180 viva answers must be treated as **compromised practice material**.
- **Direct `auth.uid()` RLS Gaps (`012` live baseline):** `test_013_matrix.mjs` confirmed **`T4`: Disabled student can still READ own profile (`HTTP 200`, row returned)**, and historical `012` still contains an inline subquery in `profiles_self_update`, role-only check in `reviews_mentor_insert`, unlocked protected task columns, and client `audit_logs` insert for active users. **Forward-only corrective migration ready (do NOT edit applied `012`):** [013_security_definer_guards_and_rls_hardening.sql](file:///d:/Internship/supabase/migrations/013_security_definer_guards_and_rls_hardening.sql).

---

## 3. Blocked Requirements (`BLOCKED`)

- **Exposed `SUPABASE_SERVICE_ROLE_KEY` Rotation:** Key shared in Phase 2 chat still requires rotation in Supabase + Vercel + `.env.local`.
- **Isolated Staging Supabase & Full Multi-Role Browser E2E:** Staging credentials (`synostack-campus-staging`) not yet provided — intentionally **not** run against production.
- **Custom SMTP & Live Email Delivery:** Not yet configured/verified in Supabase Auth.
- **Distributed Rate Limiting:** `.env.local` lacks `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (currently falling back to in-memory sliding window inside `src/lib/rate-limit.ts`).
- **Live Vercel Production Deployment Verification:** Actual deployed Vercel URL, commit SHA, env vars, error monitoring, and DB backup/PITR settings require owner Vercel access (`NEXT_PUBLIC_APP_URL` is `http://localhost:3000` locally).

---

## 4. Human Approval Requirements (`PENDING HUMAN APPROVAL`)

- **SME Academic Review & Formal Assessment Variants:** Review all 6 `v2` Draft packages in `/admin/curriculum` (none auto-published) and author separate protected formal exam variants (keeping exposed 600 MCQ / 180 viva bank for practice).
- **Legal Policy Sign-Off:** Review `/privacy`, `/terms`, and `/refund-policy`.
- **Unused Legacy College Cleanup:** Confirm whether to delete `DVCE2026`, `NST2026`, `KWEC2026` (`0` deps across 9 tables; via [006b_cleanup_unused_demo_colleges_PREVIEW_ONLY.sql](file:///d:/Internship/supabase/migrations/006b_cleanup_unused_demo_colleges_PREVIEW_ONLY.sql)). **Keep `SIET2026`** while `ENR-2026-F8660732` references it.
- **Disposition of `ENR-2026-F8660732`:** Owner confirms whether it was authorized admin payment testing or genuine enrollment.

---

## 5. Read-Only Investigation: `ENR-2026-F8660732` (No PII)

- **Registration Source:** Public student registration (`APP-2026-F8660732`, `STUDENT_REGISTERED`) at `2026-12-25T18:29:04Z` for `generative-ai-and-agents` via `SIET2026`.
- **Payment & Verification:** `PAY-1798223785834` recorded as `Cash` (`₹6,000` / `600000` paise) at `18:36:25.91Z` and marked `Verified` at `18:36:27.36Z` (`"Verified on entry by administrator"`).
- **Activation & Responsible Admin:** Activated by `super_admin` at `2026-12-25T18:36:40.80Z` with `batch_id: null`, `mentor_id: null`, `program_version_id: null`, `start_date: null`, `end_date: null`.
- **Institutional Ledger Entries:** **`0` rows (`[]`)** — `SIET2026` has `0` active `college_partnerships` agreements.
- **Why Active & Paid with `0` Batches:** Activation occurred at **`2026-12-25T18:36:40Z`**, *prior to* deploying commit `4dabb1a` (which added `checkProgramReadiness` + batch capacity guards to `/api/admin/enrollments/activate`). The earlier RPC checked only `payment_status in ('Paid', 'Waived')` and permitted `p_batch_id = null`. Timing matches the owner's manual payment UI check (`"Record & Verify Immediately"`), but final classification rests with the founder. **Record left untouched.**

---

## 6. Exact Remaining Founder Actions

1. **Run [013_security_definer_guards_and_rls_hardening.sql](file:///d:/Internship/supabase/migrations/013_security_definer_guards_and_rls_hardening.sql)** in Supabase SQL Editor *(forward-only — `012` is already live!)*, then notify so we re-verify `T1–T7` live.
2. **Switch GitHub repository to Private** (`shivamsahu213-spec/internship`).
3. **Rotate `SUPABASE_SERVICE_ROLE_KEY`** and update Vercel + `.env.local`.
4. **Configure custom SMTP**, optional **free-tier Upstash Redis** env vars, **DB backups/PITR**, and **staging Supabase (`synostack-campus-staging`)**.
5. **Share Vercel production URL** for live 38-image desktop/mobile visual sign-off, decide on `ENR-2026-F8660732` + deleting unused `DVCE2026`/`NST2026`/`KWEC2026`, and complete SME academic & legal sign-off before opening paid enrollment.

---

## 7. Production URL, Deployed Commit & Final Verdict

- **Verified Production URL / Deployed Commit:** **`UNVERIFIED`** *(local `.env.local` points to `http://localhost:3000`; latest pushed Git commit on `origin/main`: updated upon commit of `012` below).*
- **Final Controlled Pilot Readiness Verdict:** **`BLOCKED`** — do not open paid enrollment until Actions 1–5 above are completed.
