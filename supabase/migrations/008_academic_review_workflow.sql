-- ============================================================================
-- 008_academic_review_workflow.sql
-- Non-destructive migration adding formal academic review states, feedback log,
-- and an atomic transactional publication RPC protecting existing student pins.
-- Safe to run on production/staging (all new columns carry safe defaults).
-- ============================================================================

alter table public.program_versions
  add column if not exists review_status text not null default 'Draft'
    check (review_status in ('Draft', 'Under Review', 'Changes Requested', 'Approved', 'Published', 'Archived')),
  add column if not exists reviewer_id uuid references public.profiles(id),
  add column if not exists reviewed_at timestamptz,
  add column if not exists approved_by uuid references public.profiles(id),
  add column if not exists approved_at timestamptz,
  add column if not exists review_feedback text;

-- Mark already-published current versions accurately without altering content
update public.program_versions
set review_status = 'Published'
where is_current = true
  and published_at is not null
  and review_status = 'Draft';

-- Immutable audit trail for curriculum review transitions & item-level feedback
create table if not exists public.curriculum_review_logs (
  id uuid primary key default gen_random_uuid(),
  program_version_id uuid not null references public.program_versions(id) on delete cascade,
  entity_type text not null default 'program_version'
    check (entity_type in ('program_version', 'lesson', 'assignment', 'assessment', 'question', 'project')),
  entity_id text not null,
  from_status text,
  to_status text not null,
  reviewer_id uuid references public.profiles(id),
  reviewer_role text not null,
  feedback text,
  created_at timestamptz not null default now()
);

create index if not exists idx_curriculum_review_logs_version
  on public.curriculum_review_logs (program_version_id, created_at desc);

alter table public.curriculum_review_logs enable row level security;

drop policy if exists "Admins and mentors can read review logs" on public.curriculum_review_logs;
create policy "Admins and mentors can read review logs"
  on public.curriculum_review_logs for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role_code in ('super_admin', 'mentor', 'project_manager')
        and p.account_status = 'Active'
    )
  );

drop policy if exists "Only super admins insert review logs" on public.curriculum_review_logs;
create policy "Only super admins insert review logs"
  on public.curriculum_review_logs for insert
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.role_code = 'super_admin'
        and p.account_status = 'Active'
    )
  );

-- Atomic transactional publisher:
-- 1. Requires review_status = 'Approved' (never publishes Draft directly)
-- 2. Pins any unpinned legacy enrollments to the PREVIOUS version BEFORE flipping
-- 3. Promotes target version to is_current=true, published_at=now(), review_status='Published'
-- 4. Activates curriculum_months/modules/lessons under target version ONLY
-- 5. Writes immutable review log + audit_logs entry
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
  select id, program_id, version_number, review_status, is_current
  into v_target
  from public.program_versions
  where id = p_version_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Curriculum version not found.');
  end if;

  -- Internal defense-in-depth authorization check (even beyond REVOKE/GRANT)
  if not exists (
    select 1 from public.profiles
    where id = p_admin_id
      and role_code = 'super_admin'
      and account_status = 'Active'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Unauthorized publisher account.');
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
  limit 1;

  -- Protect existing students: permanently pin any enrollment still missing program_version_id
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

  -- Activate months/modules/lessons belonging ONLY to target version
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
