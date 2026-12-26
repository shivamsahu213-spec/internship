# SynoStack Campus — Comprehensive Supabase RPC & Function Security Audit

**Date:** 2026-12-26  
**Scope:** **ALL 9** SQL functions across `supabase/migrations/001`–`009`.  
**Live Probe Target:** `ulyztryastjtkgmlrygn` (non-destructive bogus-UUID `anon` probes).

---

## Complete Function Inventory & Remediation Matrix

| # | Function & Signature | Mode | Owner | Current `anon` Probe | `authenticated` Access | Internal Auth Check | `search_path` | Affected Tables | Risk / Impact | Remediation |
| :-: | --- | --- | --- | :---: | --- | --- | --- | --- | --- | --- |
| 1 | `public.activate_enrollment_idempotent(uuid, uuid, uuid, uuid, date, date)` (`004` / `009`) | `SECURITY DEFINER` | `postgres` | **PASS — `HTTP 401` (`42501`)** *(Migration `009` confirmed LIVE!)* | Revoked (`service_role` only) | **`Active super_admin`** (`009` live) | `public` | `enrollments`, `batches`, `partnership_ledger`, `audit_logs` | Was **CRITICAL (P0)** — now closed | **Verified Live via `009`** |
| 2 | `public.publish_program_version(uuid, uuid, text)` (`008` / `010`) | `SECURITY DEFINER` | `postgres` | **PASS — `HTTP 401` (`42501`)** | Revoked (`service_role` only) | Missing in applied `008` → **Added in forward-only `010`** | `public` | `program_versions`, `enrollments`, `curriculum_months`, `modules`, `lessons`, `curriculum_review_logs`, `audit_logs` | **MEDIUM (defense-in-depth):** Safe from `anon`/`auth`, internal check hardens against buggy server callers | **Run `010`:** Adds internal `Active super_admin` check + `for update` on `v_prev_id` |
| 3 | `public.current_user_role()` (`002` / `010`) | `SECURITY DEFINER` | `postgres` | **Revoke in `010`** | Required for RLS policies | **BUG in `002`:** did NOT check `account_status = 'Active'`! | `public` | `profiles` (read) | **HIGH:** Suspended/Disabled users retained RLS privileges | **Run `010`:** Add `account_status = 'Active'`, revoke from `public, anon`, grant to `authenticated, service_role` |
| 4 | `public.is_super_admin()` (`002` / `010`) | `SECURITY DEFINER` | `postgres` | `HTTP 200` (`false`) → **Revoke in `010`** | Required for RLS policies | Delegates to `current_user_role()` | `public` | `profiles` (indirect) | **HIGH** (inherits #3 until `010` applied) | **Run `010`:** Revoke from `public, anon`, grant to `authenticated, service_role` |
| 5 | `public.user_college_ids()` (`002` / `010`) | `SECURITY DEFINER` | `postgres` | `HTTP 200` (`[]`) → **Revoke in `010`** | Required for RLS policies | **BUG in `002`:** did NOT join `profiles` for `account_status = 'Active'` | `public` | `college_memberships`, `profiles` (read) | **MEDIUM:** Suspended principal/coordinator could read college rows via RLS | **Run `010`:** Join `profiles` requiring `Active` + non-deleted; revoke `public, anon` |
| 6 | `public.mentor_batch_ids()` (`002` / `010`) | `SECURITY DEFINER` | `postgres` | `HTTP 200` (`[]`) → **Revoke in `010`** | Required for RLS policies | **BUG in `002`:** did NOT check `account_status = 'Active'` | `public` | `batches`, `profiles` (read) | **MEDIUM:** Suspended mentor could read batch rows via RLS | **Run `010`:** Join `profiles` requiring `Active` + non-deleted; revoke `public, anon` |
| 7 | `public.mentor_project_ids()` (`002` / `010`) | `SECURITY DEFINER` | `postgres` | **Revoke in `010`** | Required for RLS policies | **BUG in `002`:** did NOT check `account_status = 'Active'` | `public` | `project_members`, `profiles` (read) | **MEDIUM:** Suspended mentor/PM could read project rows via RLS | **Run `010`:** Join `profiles` requiring `Active` + non-deleted; revoke `public, anon` |
| 8 | `public.set_updated_at()` (`001`) | `SECURITY INVOKER` (trigger) | `postgres` | Trigger-only | Trigger-only | N/A | **Unset → `public` in `010`** | Timestamp columns | LOW (trigger hygiene) | **Run `010`:** `alter function ... set search_path = public` |
| 9 | `public.prevent_immutable_delete()` (`001`) | `SECURITY INVOKER` (trigger) | `postgres` | Trigger-only | Trigger-only | N/A | **Unset → `public` in `010`** | `audit_logs`, `partnership_ledger` | LOW (trigger hygiene) | **Run `010`:** `alter function ... set search_path = public` |

*(No dedicated RPC functions exist yet for `manual_payments`, refunds, certificate issuance, or role assignment — those operations run strictly through Next.js server routes using `requireRoles(["super_admin"])` + `service_role`.)*

---

## Pre-Flight Data Compatibility Check (Executed Read-Only on Live Supabase)

- `program_versions` rows with `is_current = true`: **`6` total, `0` duplicate programs** → `idx_program_versions_one_current` applies cleanly without error.
- `manual_payments`: **`1` total, `0` rows violating `refunded_amount_paise <= amount_received_paise`** → `chk_manual_payments_refund_le_received` applies cleanly.
- `batches`: **`0` total** → zero over-capacity conflicts.

## Exact Forward-Only SQL Execution Order (Supabase SQL Editor)

> **Migrations `008` and `009` are CONFIRMED LIVE** (`activate_enrollment_idempotent` & `publish_program_version` both return `HTTP 401 / 42501` to `anon`). Do **NOT** re-run historical `002`, `008`, or `009`. Execute only these **2** remaining forward-only scripts:

1. **`supabase/migrations/010_forward_rpc_least_privilege.sql`** — enforces `account_status = 'Active'` across all 5 RLS helpers (revoking `anon`), adds internal `Active super_admin` check to `publish_program_version`, pins `search_path` on triggers.
2. **`supabase/migrations/011_disable_fictional_college_links.sql`** — disables `registration_link_active` on `SIET2026`, `DVCE2026`, `NST2026`, `KWEC2026` (**preserves `SIET2026` and both student enrollments untouched**).

## New Forward-Only Migration `013` (Migration `012` Already Live)

Live probing confirmed `012_lock_profile_status_self_update.sql` is **already applied** (suspended self-reactivation returned `HTTP 200 | []`, status remained `Suspended`). Do **not** edit historical `012`. Run **[013_security_definer_guards_and_rls_hardening.sql](file:///d:/Internship/supabase/migrations/013_security_definer_guards_and_rls_hardening.sql)** to add:
- `public.is_active_user()` (`SECURITY DEFINER`, `search_path=public`, `authenticated/service_role` only).
- `public.mentor_enrollment_ids()` (`SECURITY DEFINER`, `search_path=public`, `authenticated/service_role` only).
- `public.guard_profile_protected_columns()` `BEFORE UPDATE` trigger (locks `id`, `role_id`, `role_code`, `email`, `account_status`, `deleted_at`, `college_code_entered`, `created_at`) + zero-recursion `profiles_self_update` & `profiles_self_read`.
- Strict assignment-scoped `reviews_mentor_insert` & `reviews_student_read`.
- `public.guard_task_protected_columns()` `BEFORE UPDATE` trigger + explicit `WITH CHECK` on `tasks_student_update_own` (restricts student status transitions to `To Do / In Progress / Submitted`).
- `audit_admin_insert` restricted strictly to `public.is_super_admin()` + `public.prevent_immutable_update()` trigger blocking `UPDATE` on `audit_logs`.
- `public.is_active_user()` applied to **13** remaining direct `auth.uid()` RLS & private storage policies (leaving legitimate public reads intact).

### Lock Ordering & Deadlock Safety Review
- `activate_enrollment_idempotent` locks `enrollments` → `batches` (`FOR UPDATE`). Because `batches` is only locked per single `batch_id` inside activation (never in multi-batch cycles), recommend keeping any future batch-transfer RPC locking `enrollments` → `batches` (ordered by `id ASC` if touching two batches).
- `publish_program_version` locks target `program_versions` row → previous `is_current=true` row (`FOR UPDATE`), preventing simultaneous publication races alongside unique index `idx_program_versions_one_current`.
