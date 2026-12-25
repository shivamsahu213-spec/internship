# SynoStack Campus — Academic Content Development Progress (Phase 6A)

**Repository:** `https://github.com/shivamsahu213-spec/internship.git`  
**Starting Commit:** `7e8800e`  
**Strategy:** Complete, verify in live Supabase, and validate **one program at a time** in the required sequence. New curriculum versions are stored as `program_versions` (`version_number = 2`, `is_current = false`, `published_at = null`) so they remain **Draft / Pending Academic Review** until explicitly approved. Paid enrollment remains closed.

## Program Sequence & Status Matrix

| # | Program | Slug | Status | Weekly Units | Lessons | Assignments | Assessment Rounds (R1–R6) | Question Bank (R1) | Viva Questions (R6) | Mini Projects | Capstone | Draft Content | Reviewed Content | Remaining Work |
| :-: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | **Full Stack Web Development** | `full-stack-web-development` | **v2 Draft Complete & Verified** | **24 / 24** (v1 preserved: 6) | **72 / 72** (v1: 12) | **24 / 24** (v1: 6) | **6 / 6** (upgraded) | **107 / 100** (100 v2 + 7 v1) | **30 / 30** | **3 / 3** (+18 tasks incl. capstone) | **1 / 1** | 72 lessons, 24 assignments, 130 new Qs/viva, 4 templates | 0 (pending human QA) | Human academic quality review before publishing v2 |
| 2 | Salesforce Development and Administration | `salesforce-development` | Queued (Next) | 0 / 24 (v1: 6) | 0 / 72 (v1: 6) | 0 / 24 (v1: 6) | 6 (skeleton) | 2 / 100 | 0 / 30 | 0 / 3 | 0 / 1 | Pending | 0 | Author full v2 package using `seed-academic-program.mjs` |
| 3 | Software Testing and Quality Assurance | `software-testing-qa` | Queued | 0 / 24 (v1: 6) | 0 / 72 (v1: 6) | 0 / 24 (v1: 6) | 6 (skeleton) | 2 / 100 | 0 / 30 | 0 / 3 | 0 / 1 | Pending | 0 | Author full v2 package |
| 4 | Artificial Intelligence | `artificial-intelligence` | Queued | 0 / 24 (v1: 6) | 0 / 72 (v1: 6) | 0 / 24 (v1: 6) | 6 (skeleton) | 4 / 100 | 0 / 30 | 0 / 3 | 0 / 1 | Pending | 0 | Author full v2 package |
| 5 | Data Analytics | `data-analytics` | Queued | 0 / 24 (v1: 6) | 0 / 72 (v1: 6) | 0 / 24 (v1: 6) | 6 (skeleton) | 3 / 100 | 0 / 30 | 0 / 3 | 0 / 1 | Pending | 0 | Author full v2 package |
| 6 | Digital Marketing | `digital-marketing` | Queued | 0 / 24 (v1: 6) | 0 / 72 (v1: 6) | 0 / 24 (v1: 6) | 6 (skeleton) | 2 / 100 | 0 / 30 | 0 / 3 | 0 / 1 | Pending | 0 | Author full v2 package |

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
    - `questions`: R1 = 107 (100 v2 + 7 v1), R6 Viva = 30
    - `assessment_answer_keys`: 137 (strictly server-only)
    - `projects`: 4 templates (`is_template = true`, `status = 'Upcoming'`) + 18 `tasks`
- **External documentation URLs:** 29/29 official MDN, TypeScript, Git, GitHub, React, Next.js, Zod, React Hook Form, Node.js, PostgreSQL, Supabase, OWASP, Playwright, Vitest, web.dev, and Vercel links verified **HTTP 200** prior to authoring.
- **Program status:** Remains `Coming Soon` (paid enrollment closed). `v2` remains `is_current = false`, `published_at = null` until human academic review approves promotion.

## Quality & Integrity Guardrails
- Original content only (no copied proprietary courses, no placeholder paragraphs).
- Zero confidential internal product names or payment gateway references.
- Zero fake students, mentors, batches, enrollments, payments, or ledger entries created by Phase 6A scripts (note: 1 pre-existing/external `Pending Activation` enrollment `ENR-2026-1B047FB7` appeared at `2026-12-25T18:03:19Z` and was left untouched).
- Deterministic UUIDv5-style IDs ensure repeatable, duplicate-free re-seeding.
- Answer keys and viva model answers live strictly in server-only `assessment_answer_keys`.

## Session Log
- **2026-12-25:** Inspected live Supabase schema & FSWD v1 records. Verified 29/29 official documentation URLs (HTTP 200). Built reusable idempotent seeder `scripts/seed-academic-program.mjs`. Completed, seeded, re-run-verified, and security-checked **Program 1: Full Stack Web Development** (`v2` Draft). Next queued program: **Salesforce Development and Administration**.
