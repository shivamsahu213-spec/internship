# SynoStack Campus — Functional Test Matrix (Phase 6B)

> **Honesty Rule:** Routes marked **Code Verified / Live Read-Checked** have NOT been run through end-to-end synthetic write transactions in staging yet because staging Supabase credentials (`synostack-campus-staging`) are not yet provided. **Do not perform destructive write testing in production.**

## Public Website & Auth

| Route / Feature | Expected Behavior | Status | Evidence / Notes |
| --- | --- | --- | --- |
| `/` (Homepage) | Renders 38/38 approved `.webp` assets, zero `404`s, no demo launcher in prod | **Live Read Verified** | `IMAGE_MANIFEST.json`: `38/38` approved & present on disk |
| `/programs`, `/programs/[slug]` | Shows 20 DB-backed programs cleanly | **Code Verified** | Requires staging visual check at 360px–1440px |
| `/college-partnership` & `/api/public/inquiries` | Validates with Zod, persists to `partnership_inquiries`, rate-limited (`10/15m`) | **Hardened in 6B** | Needs staging POST test |
| `/apply` & `/api/auth/register` | Validates college code, falls back to EOI if unready, rate-limited (`25/15m`), creates `student` only | **Hardened in 6B** | Never escalates role; needs staging E2E |
| `/verify-certificate` & `/api/public/verify-certificate` | Public lookup by code, rate-limited (`30/5m`), distinguishes `is_demo` | **Hardened in 6B** | Needs staging issue/verify/revoke test |
| `/api/colleges/validate` | Validates college code, rejects deactivated links, rate-limited (`30/5m`) | **Hardened in 6B** | Needs staging E2E |
| `/student/login`, `/partner/login`, `/mentor/login`, `/admin/login` | Empty forms, real Supabase Auth, zero demo shortcuts in prod | **Code Verified** | Confirm SMTP + redirects before testing reset/confirm |

## Administrator Portal (`/admin/*`)

| Route | Key Actions | Status | Notes |
| --- | --- | --- | --- |
| `/admin/programs` | Lists 20 programs + **live readiness checks** (`Published`, `Lessons`, `Mentor Batch`, `Capacity`) & exact `409` blockers | **Enhanced in 6B** | Currently `0/20` ready (`batches=0`, `v2` Draft) |
| `/admin/curriculum` | Switch program & version (`v1`/`v2`), inspect counts, transition `Draft`→`Under Review`→`Changes Requested`→`Approved`→`Published`→`Archived`, feedback log, add draft lesson | **Enhanced in 6B** | Apply `008_academic_review_workflow.sql` to persist reviews |
| `/admin/payments` | Record offline payment / waiver (integer paise), verify/reject/refund, duplicate UTR guard, duplicate-verify `409` guard | **Hardened in 6B** | Verified `PAY-1798223785834` (₹6,000) exists untouched |
| `/admin/enrollments` | Manage enrollments, **Record Payment** shortcut, activate only when paid + email confirmed + program ready + capacity left | **Code Verified** | `ENR-2026-1B047FB7` & `ENR-2026-F8660732` untouched |
| `/admin/colleges`, `/admin/mentors`, `/admin/batches`, `/admin/students`, `/admin/students/bulk` | CRUD + search + bulk CSV import + college links | **Pending Staging E2E** | Run full lifecycle once staging DB supplied |
| `/admin/assessments`, `/admin/projects`, `/admin/tasks`, `/admin/lectures`, `/admin/certificates`, `/admin/partnerships`, `/admin/reports`, `/admin/notifications`, `/admin/audit-logs`, `/admin/settings` | Full CRUD backed by Supabase | **Pending Staging E2E** | Verify every button persists & obeys permissions |

## Student / Mentor / College Portals

| Portal | Routes | Status | Notes |
| --- | --- | --- | --- |
| **Student** (`/student/*`) | Dashboard, Learning, Roadmap, Assessments, Tasks, Projects, Attendance, Lectures, Leaderboard, Feedback, Certificates, Career, Profile, Support | **Draft-RLS Verified (`8/8`) / E2E Pending Staging** | Confirm unlocked vs locked URL access + assignment resubmit + R1–R6 flow in staging |
| **Mentor** (`/mentor/*`) | Dashboard, Batches, Students, Tasks, Reviews, Assessments, Lectures, Attendance, Feedback | **Pending Staging E2E** | Test cross-mentor assignment isolation |
| **College** (`/partner/*`) | Dashboard, Students, Batches, Performance, Attendance, Reports, Partnership, Ledger, Announcements, Settings | **Pending Staging E2E** | Test cross-college isolation & CSV export |

## Legacy Fictional College Cleanup Preview (Read-Only)

| Code | Name | Status | Enrollments | Applications | Memberships | Batches | Safe to Delete? |
| --- | --- | --- | ---: | ---: | ---: | ---: | :---: |
| **`SIET2026`** | Sahyadri Institute of Engineering & Technology | Active | **1** (`ENR-2026-F8660732`) | **1** | **1** | 0 | **NO — DO NOT DELETE** |
| **`DVCE2026`** | Deccan Valley College of Engineering | Active | 0 | 0 | 0 | 0 | **Yes (awaiting approval)** |
| **`NST2026`** | Narmada School of Technology | MOU Signed | 0 | 0 | 0 | 0 | **Yes (awaiting approval)** |
| **`KWEC2026`** | Kaveri Women's Engineering College | Onboarding | 0 | 0 | 0 | 0 | **Yes (awaiting approval)** |

> **Important Change from Earlier Audits:** `SIET2026` now holds **1 live enrollment (`ENR-2026-F8660732`), 1 application, and 1 college membership**. Never run `006_cleanup_demo_colleges_PREVIEW_ONLY.sql` including `SIET2026` without first reassigning or deciding what to do with that record.
