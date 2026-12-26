# SynoStack Campus — Academic Content Development Progress (Phase 6A)

**Repository:** `https://github.com/shivamsahu213-spec/internship.git`  
**Starting Commit:** `7e8800e`  
**Strategy:** Complete, verify in live Supabase, and validate **one program at a time** in the required sequence. New curriculum versions are stored as `program_versions` (`version_number = 2`, `is_current = false`, `published_at = null`) so they remain **Draft / Pending Academic Review** until explicitly approved. Paid enrollment remains closed.

## Program Sequence & Status Matrix

| # | Program | Slug | Status | Weekly Units | Lessons | Assignments | Assessment Rounds (R1–R6) | Question Bank (R1) | Viva Questions (R6) | Mini Projects | Capstone | Draft Content | Reviewed Content | Remaining Work |
| :-: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | **Full Stack Web Development** | `full-stack-web-development` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 12) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 7) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |
| 2 | **Salesforce Development and Administration** | `salesforce-development` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 6) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 2) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |
| 3 | **Software Testing and Quality Assurance** | `software-testing-qa` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 6) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 2) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |
| 4 | **Artificial Intelligence** | `artificial-intelligence` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 6) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 4) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |
| 5 | **Data Analytics** | `data-analytics` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 6) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 3) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |
| 6 | **Digital Marketing** | `digital-marketing` | **v2 Draft Complete & Isolated** | **24 / 24** (v1: 6) | **72 / 72** (v1: 6) | **24 / 24** (v1: 6) | **6 / 6** (`v2` FK pinned) | **100 / 100** (v1 separate: 2) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 Qs/viva, 4 templates | 0 (pending human QA) | Human academic review before publishing v2 |

## Program 1 Verification — Full Stack Web Development (`v2` Draft)
- **Source files (version-controlled):** `content/academic/full-stack-web-development/`
  - `meta.mjs`, `lesson-builder.mjs` (enforces all 14 required sections)
  - `month-1.mjs` .. `month-5.mjs` (Months 1–6, Weeks 1–24, **72 substantive lessons**, **24 assignments**)
  - `curriculum-months-1-3.mjs`, `curriculum-months-4-6.mjs`
  - `assessments.mjs` (Rounds 1–6 with problem statement, context, constraints, deliverables, acceptance criteria, rubric JSONB, AI disclosure)
  - `questions-bank.mjs` (**100 validated R1 technical MCQs** with server-only rationales)
  - `viva-questions.mjs` (**30 R6 viva questions** with server-only model answers & live-modification follow-ups)
  - `projects.mjs` (**3 mini project templates + 1 capstone template**, 18 scoped tasks in `tasks`)
- **Reusable idempotent seeder:** `scripts/seed-academic-program.mjs`
  - Verified **2 consecutive runs** produce identical live counts (**0 duplicates**):
    - `curriculum_months`: 6 (`is_active = false`)
    - `modules`: 24 weekly units (`is_active = false`)
    - `prerequisites`: 23 chained (`Week N` → `Week N-1`)
    - `lessons`: 72 (`active = 0`, `draft = 72`)
    - `assignments`: 24
    - `assessments`: 6 rounds (`R1..R6`)
    - `questions`: v2 R1 = 100 (strictly isolated; legacy v1 = 7 separate), v2 R6 Viva = 30
    - `assessment_answer_keys`: 130 v2 (strictly server-only)
    - `projects`: 4 templates (`is_template = true`, `status = 'Upcoming'`, `program_version_id` set) + 18 `tasks`
- **External documentation URLs:** 29/29 official MDN, TypeScript, Git, GitHub, React, Next.js, Zod, React Hook Form, Node.js, PostgreSQL, Supabase, OWASP, Playwright, Vitest, web.dev, and Vercel links verified **HTTP 200** prior to authoring.
- **Live Program Status Note:** Migration `007_academic_version_isolation.sql` is **LIVE** (`HTTP 200` on `assessments.program_version_id`, `projects.program_id/program_version_id`, `enrollments.program_version_id`). Audit logs show an authenticated `super_admin` changed all 20 programs to `Active` on `2026-12-25` between `18:18:35Z` and `18:21:52Z`; statuses were not overwritten. Commit `de9cd53` adds server-side `checkProgramReadiness`, email-verification enforcement, permanent enrollment version pinning, and registration rate/EOI guards.

## Quality & Integrity Guardrails
- Original content only (no copied proprietary courses, no placeholder paragraphs).
- Zero confidential internal product names or payment gateway references.
- Zero fake students, mentors, batches, enrollments, payments, or ledger entries created by Phase 6A scripts (note: 1 pre-existing/external `Pending Activation` enrollment `ENR-2026-1B047FB7` appeared at `2026-12-25T18:03:19Z` and was left untouched).
- Deterministic UUIDv5-style IDs ensure repeatable, duplicate-free re-seeding.
- Answer keys and viva model answers live strictly in server-only `assessment_answer_keys`.

## Session Log
- **2026-12-25 (Batch 2):** Resolved v1/v2 version isolation (`supabase/migrations/007_academic_version_isolation.sql`, strict filtering in `/api/student/assessments` & `/api/student/learning`, anchored `v2` assessments in `seed-academic-program.mjs` — commit `ea69ccf`). Investigated `ENR-2026-1B047FB7` (genuine email registration for AI track, `Pending Activation`, untouched). Completed, seeded twice (idempotent, 0 duplicates), and verified **Program 2: Salesforce Development and Administration** (`v2` Draft; 21/21 official Salesforce/Trailhead/Git/GitHub URLs HTTP 200; dropped 1 HTTP 404 URL).
- **2026-12-26 (Batch 3):** Confirmed migration `007` is live (`HTTP 200`). Identified `super_admin` `PROGRAM_UPDATED` audit entries (`18:18Z`–`18:21Z`) explaining `Active` program statuses. Shipped `checkProgramReadiness` gate, unverified-email `403` guard, permanent `enrollments.program_version_id` pinning, and registration EOI/rate-limit guard (`de9cd53`). Completed, double-seeded idempotently, and RLS-verified (**8/8** authenticated student JWT Draft-isolation tests PASS, 0 leaked keys) **Program 3: Software Testing and Quality Assurance** (`v2` Draft; 20/20 official QA URLs HTTP 200). Next queued: **Artificial Intelligence**.
- **2026-12-26 (Batch 4):** Enforced final readiness safeguards across registration, enrollment update, and activation (`4dabb1a`). Completed and double-seeded idempotently **Program 4: Artificial Intelligence** (`ebb1e0c`; 18/18 official AI URLs HTTP 200; 6/24/23/72/24/6/100/30/130/4/18), **Program 5: Data Analytics** (`0d36195`; 6/24/23/72/24/6/100/30/130/4/18; 0 forbidden terms), and **Program 6: Digital Marketing** (`v2` Draft; 17/17 official SEO/GA4/Ads/Policy/FTC/GDPR/RFC 8058 URLs HTTP 200; 6/24/23/72/24/6/100/30/130/4/18; 0 forbidden terms; zero unauthorized ad spend). All 6 core Phase 6A programs complete as **Draft / Pending Human Academic Review**.
