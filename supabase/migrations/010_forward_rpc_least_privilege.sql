-- ============================================================================
-- 010_forward_rpc_least_privilege.sql
-- Forward-only security hardening migration (do NOT re-run historical 002/008).
-- Pre-requisite: apply 009_concurrency_and_integrity_guards.sql first.
--
-- Fixes uncovered by Phase 6C Comprehensive RPC Audit:
--   1. Suspended/Disabled profiles previously retained RLS privileges because
--      current_user_role(), user_college_ids(), mentor_batch_ids(), and
--      mentor_project_ids() did not enforce account_status = 'Active'.
--   2. publish_program_version() (already applied via 008) gains an internal
--      Active super_admin role check (defense-in-depth beyond REVOKE/GRANT).
--   3. Trigger functions set_updated_at() and prevent_immutable_delete() get
--      explicit search_path = public.
--   4. Explicitly revokes anon access from authenticated-only RLS helpers
--      while preserving authenticated execution so RLS policies work cleanly.
--
-- Rollback note: restore prior function definitions from 001/002/008 if needed.
-- ============================================================================

-- 1. Enforce account_status = 'Active' inside core RLS helper functions
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role_code
  from public.profiles
  where id = auth.uid()
    and deleted_at is null
    and account_status = 'Active'
  limit 1;
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'super_admin', false);
$$;

create or replace function public.user_college_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select cm.college_id
  from public.college_memberships cm
  join public.profiles p on p.id = cm.profile_id
  where cm.profile_id = auth.uid()
    and cm.is_active = true
    and p.deleted_at is null
    and p.account_status = 'Active'
    and cm.role_code in ('college_principal', 'college_coordinator');
$$;

create or replace function public.mentor_batch_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select b.id
  from public.batches b
  join public.profiles p on p.id = b.mentor_id
  where b.mentor_id = auth.uid()
    and p.deleted_at is null
    and p.account_status = 'Active';
$$;

create or replace function public.mentor_project_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select pm.project_id
  from public.project_members pm
  join public.profiles p on p.id = pm.profile_id
  where pm.profile_id = auth.uid()
    and p.deleted_at is null
    and p.account_status = 'Active'
    and pm.member_role in ('mentor', 'pm', 'reviewer');
$$;

-- Restrict helper functions strictly to authenticated + service_role (never anon/public)
revoke all on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated, service_role;

revoke all on function public.is_super_admin() from public, anon;
grant execute on function public.is_super_admin() to authenticated, service_role;

revoke all on function public.user_college_ids() from public, anon;
grant execute on function public.user_college_ids() to authenticated, service_role;

revoke all on function public.mentor_batch_ids() from public, anon;
grant execute on function public.mentor_batch_ids() to authenticated, service_role;

revoke all on function public.mentor_project_ids() from public, anon;
grant execute on function public.mentor_project_ids() to authenticated, service_role;

-- 2. Forward-only defense-in-depth update for publish_program_version
create or replace function public.publish_program_version(
  p_version_id uuid,
  p_admin_id uuid,
  p_feedback text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target record;
  v_prev_id uuid;
begin
  -- Defense-in-depth internal authorization check
  if not exists (
    select 1 from public.profiles
    where id = p_admin_id
      and role_code = 'super_admin'
      and account_status = 'Active'
      and deleted_at is null
  ) then
    return jsonb_build_object('ok', false, 'error', 'Unauthorized publisher account.');
  end if;

  select id, program_id, version_number, review_status, is_current
  into v_target
  from public.program_versions
  where id = p_version_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Curriculum version not found.');
  end if;

  if v_target.review_status <> 'Approved' then
    return jsonb_build_object(
      'ok', false,
      'error', format('Version must be Approved before publishing (current: %s).', v_target.review_status)
    );
  end if;

  select id into v_prev_id
  from public.program_versions
  where program_id = v_target.program_id
    and is_current = true
    and id <> v_target.id
  for update;

  -- Protect existing students: permanently pin any unpinned enrollment to PREVIOUS version
  if v_prev_id is not null then
    update public.enrollments
    set program_version_id = v_prev_id
    where program_id = v_target.program_id
      and program_version_id is null;

    update public.program_versions
    set is_current = false
    where id = v_prev_id;
  end if;

  update public.program_versions
  set is_current = true,
      published_at = now(),
      review_status = 'Published',
      approved_by = coalesce(approved_by, p_admin_id),
      approved_at = coalesce(approved_at, now()),
      review_feedback = coalesce(p_feedback, review_feedback)
  where id = v_target.id;

  update public.curriculum_months
  set is_active = true
  where program_version_id = v_target.id;

  update public.modules
  set is_active = true
  where curriculum_month_id in (
    select id from public.curriculum_months where program_version_id = v_target.id
  );

  update public.lessons
  set is_active = true
  where module_id in (
    select m.id
    from public.modules m
    join public.curriculum_months cm on cm.id = m.curriculum_month_id
    where cm.program_version_id = v_target.id
  );

  insert into public.curriculum_review_logs (
    program_version_id, entity_type, entity_id, from_status, to_status,
    reviewer_id, reviewer_role, feedback
  ) values (
    v_target.id, 'program_version', v_target.id::text, 'Approved', 'Published',
    p_admin_id, 'super_admin', coalesce(p_feedback, 'Transact-published by authorized super admin.')
  );

  insert into public.audit_logs (
    actor_id, actor_role, action, entity_type, entity_id, details
  ) values (
    p_admin_id, 'super_admin', 'CURRICULUM_VERSION_PUBLISHED', 'program_version',
    v_target.id::text,
    jsonb_build_object(
      'programId', v_target.program_id,
      'versionNumber', v_target.version_number,
      'previousVersionId', v_prev_id
    )
  );

  return jsonb_build_object(
    'ok', true,
    'versionId', v_target.id,
    'versionNumber', v_target.version_number,
    'previousVersionId', v_prev_id
  );
end;
$$;

revoke all on function public.publish_program_version(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.publish_program_version(uuid, uuid, text) to service_role;

-- 3. Trigger hygiene: explicit search_path on trigger functions
alter function public.set_updated_at() set search_path = public;
alter function public.prevent_immutable_delete() set search_path = public;
