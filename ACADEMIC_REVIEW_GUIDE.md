# SynoStack Campus — Academic Review & Publication Guide

## Review Lifecycle States

Implemented in `supabase/migrations/008_academic_review_workflow.sql` and `/admin/curriculum`:

1. **Draft** — Initial authored curriculum (`is_current=false`, `published_at=null`, modules/lessons `is_active=false`). Invisible to students.
2. **Under Review** — Assigned for subject-matter inspection.
3. **Changes Requested** — Reviewer must enter explicit feedback notes (API rejects empty feedback with HTTP `400`).
4. **Approved** — Authorized reviewer signs off accuracy; records `approved_by` and `approved_at`. Required before publication is unlocked.
5. **Published** — Promoted atomically via PostgreSQL RPC `publish_program_version(p_version_id, p_admin_id, p_feedback)`.
6. **Archived** — Retired curriculum version retained for historical student records.

## Step-by-Step Workflow in `/admin/curriculum`

1. Navigate to **`/admin/curriculum`** (Super Admin / Mentor / Project Manager read access; **only Super Admin** can transition states or publish).
2. Select a **Program** and toggle the **Version dropdown** (`v1 (Current)` vs `v2 (Draft)`).
3. Inspect counts (`Months`, `Weeks`, `Lessons`, `Assignments`, `Rounds`, `Questions`) and review each module/lesson.
4. Enter feedback notes in **Reviewer Feedback / Change Request Notes**.
5. Click **Mark Under Review** → verify content → click **Request Changes** (if defects found) or **Approve Version** (once SME sign-off completes).
6. Only when status is **Approved**, click **Publish Transactionally**.

## Transactional Version Protection Guarantee

When `publish_program_version` runs:
1. Locks the target `program_versions` row (`FOR UPDATE`).
2. Rejects publication unless `review_status = 'Approved'`.
3. **Pins any unpinned legacy enrollments** (such as `ENR-2026-F8660732`) permanently to the **previous** `program_version_id` *before* switching `is_current`.
4. Sets target `is_current=true`, `published_at=now()`, `review_status='Published'`, and activates `curriculum_months`, `modules`, and `lessons` **belonging only to the target version**.
5. Writes immutable entries to `curriculum_review_logs` and `audit_logs`.

> **Prerequisite:** Apply `supabase/migrations/008_academic_review_workflow.sql` in Supabase SQL Editor before recording persistent review transitions or calling `publish_program_version`.
