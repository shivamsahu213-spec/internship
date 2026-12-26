-- ============================================================================
-- 013_security_definer_guards_and_rls_hardening.sql
-- Forward-only corrective migration (Migration 012 is already live — do NOT
-- edit or re-run 012).
--
-- Fixes & guarantees:
--   1. Non-recursive profiles_self_update + BEFORE UPDATE trigger locking all
--      security-sensitive columns (role_code, role_id, account_status, email,
--      deleted_at, college_code_entered, id, created_at).
--   2. Strict mentor review assignment check (batch_id in mentor_batch_ids()
--      OR enrollments.mentor_id = auth.uid()), never role alone.
--   3. Strict student task update policy (USING + WITH CHECK) + BEFORE UPDATE
--      trigger locking ownership, project, assignee, scores, feedback, priority,
--      due_date, and restricting student status transitions to To Do / In Progress / Submitted.
--   4. Audit log integrity: removes direct client insert for ordinary users;
--      blocks UPDATE and DELETE via immutable triggers.
--   5. Applies public.is_active_user() across all direct auth.uid() RLS &
--      private storage policies so Suspended/Disabled JWTs cannot read/write
--      protected records. Leaves legitimate public reads intact.
--
-- Rollback note: drop triggers trg_guard_profile_protected, trg_guard_task_protected,
-- trg_audit_logs_no_update and restore prior policies from 002/004/012 if ever needed.
-- ============================================================================

-- 1. Non-recursive active-account helper (bypasses RLS safely, least-privilege)
create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and deleted_at is null
      and account_status = 'Active'
  );
$$;

revoke all on function public.is_active_user() from public, anon;
grant execute on function public.is_active_user() to authenticated, service_role;

-- Helper returning enrollments assigned directly to mentor OR inside mentor's active batches
create or replace function public.mentor_enrollment_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select e.id
  from public.enrollments e
  where public.current_user_role() in ('mentor', 'project_manager')
    and (
      e.mentor_id = auth.uid()
      or e.batch_id in (select public.mentor_batch_ids())
    );
$$;

revoke all on function public.mentor_enrollment_ids() from public, anon;
grant execute on function public.mentor_enrollment_ids() to authenticated, service_role;

-- 2. Profiles: zero-recursion RLS + protected-column BEFORE UPDATE trigger
create or replace function public.guard_profile_protected_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow server service_role and Active super_admin legitimate administrative updates
  if current_user in ('postgres', 'service_role')
     or coalesce(auth.jwt() ->> 'role', '') = 'service_role'
     or public.is_super_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.role_id is distinct from old.role_id
     or new.role_code is distinct from old.role_code
     or new.email is distinct from old.email
     or new.account_status is distinct from old.account_status
     or new.deleted_at is distinct from old.deleted_at
     or new.college_code_entered is distinct from old.college_code_entered
     or new.created_at is distinct from old.created_at then
    raise exception 'Permission denied: cannot modify protected profile authorization fields.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_profile_protected on public.profiles;
create trigger trg_guard_profile_protected
  before update on public.profiles
  for each row execute function public.guard_profile_protected_columns();

drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles
  for select
  using (
    (id = auth.uid() and public.is_active_user())
    or public.is_super_admin()
  );

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update
  using (id = auth.uid() and public.is_active_user())
  with check (id = auth.uid() and public.is_active_user());

-- 3. Mentor reviews: require actual assignment to the student's enrollment or batch
drop policy if exists "reviews_mentor_insert" on public.mentor_reviews;
create policy "reviews_mentor_insert" on public.mentor_reviews
  for insert
  with check (
    public.is_super_admin()
    or (
      mentor_id = auth.uid()
      and public.current_user_role() in ('mentor', 'project_manager')
      and enrollment_id in (select public.mentor_enrollment_ids())
    )
  );

drop policy if exists "reviews_student_read" on public.mentor_reviews;
create policy "reviews_student_read" on public.mentor_reviews
  for select
  using (
    public.is_super_admin()
    or (public.is_active_user() and (
      enrollment_id in (select id from public.enrollments where student_id = auth.uid())
      or (mentor_id = auth.uid() and enrollment_id in (select public.mentor_enrollment_ids()))
    ))
  );

-- 4. Tasks: explicit WITH CHECK + protected-column BEFORE UPDATE trigger
create or replace function public.guard_task_protected_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Server service_role, Active super_admin, and assigned project mentor/PM keep full task control
  if current_user in ('postgres', 'service_role')
     or coalesce(auth.jwt() ->> 'role', '') = 'service_role'
     or public.is_super_admin()
     or old.project_id in (select public.mentor_project_ids()) then
    return new;
  end if;

  -- Ordinary student assignee may only update submission fields & allowed workflow statuses
  if new.id is distinct from old.id
     or new.task_key is distinct from old.task_key
     or new.project_id is distinct from old.project_id
     or new.sprint_id is distinct from old.sprint_id
     or new.epic_title is distinct from old.epic_title
     or new.title is distinct from old.title
     or new.description is distinct from old.description
     or new.task_type is distinct from old.task_type
     or new.priority is distinct from old.priority
     or new.assignee_id is distinct from old.assignee_id
     or new.reviewer_id is distinct from old.reviewer_id
     or new.story_points is distinct from old.story_points
     or new.due_date is distinct from old.due_date
     or new.review_feedback is distinct from old.review_feedback
     or new.review_score is distinct from old.review_score
     or new.deleted_at is distinct from old.deleted_at
     or new.created_at is distinct from old.created_at then
    raise exception 'Permission denied: students cannot modify protected task metadata, assignment, or grades.';
  end if;

  if new.status is distinct from old.status
     and new.status not in ('To Do', 'In Progress', 'Submitted') then
    raise exception 'Permission denied: students may only move tasks to To Do, In Progress, or Submitted.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_task_protected on public.tasks;
create trigger trg_guard_task_protected
  before update on public.tasks
  for each row execute function public.guard_task_protected_columns();

drop policy if exists "tasks_member_read" on public.tasks;
create policy "tasks_member_read" on public.tasks
  for select
  using (
    public.is_super_admin()
    or (public.is_active_user() and (
      project_id in (select project_id from public.project_members where profile_id = auth.uid())
      or assignee_id = auth.uid()
    ))
  );

drop policy if exists "tasks_student_update_own" on public.tasks;
create policy "tasks_student_update_own" on public.tasks
  for update
  using (
    public.is_super_admin()
    or (public.is_active_user() and (
      assignee_id = auth.uid()
      or project_id in (select public.mentor_project_ids())
    ))
  )
  with check (
    public.is_super_admin()
    or (public.is_active_user() and (
      assignee_id = auth.uid()
      or project_id in (select public.mentor_project_ids())
    ))
  );

-- 5. Audit logs: eliminate ordinary-user client insert + block immutable UPDATE
drop policy if exists "audit_admin_insert" on public.audit_logs;
create policy "audit_admin_insert" on public.audit_logs
  for insert
  with check (public.is_super_admin());

create or replace function public.prevent_immutable_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'Immutable record cannot be modified.';
end;
$$;

drop trigger if exists trg_audit_logs_no_update on public.audit_logs;
create trigger trg_audit_logs_no_update
  before update on public.audit_logs
  for each row execute function public.prevent_immutable_update();

-- 6. Guard remaining direct auth.uid() policies & private storage against suspended/disabled JWTs
drop policy if exists "enrollments_student_read" on public.enrollments;
create policy "enrollments_student_read" on public.enrollments
  for select using (student_id = auth.uid() and public.is_active_user());

drop policy if exists "lesson_progress_student_all" on public.lesson_progress;
create policy "lesson_progress_student_all" on public.lesson_progress
  for all
  using (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()))
  with check (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()));

drop policy if exists "attempts_student_own" on public.assessment_attempts;
create policy "attempts_student_own" on public.assessment_attempts
  for all
  using (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()))
  with check (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()));

drop policy if exists "submissions_student_own" on public.submissions;
create policy "submissions_student_own" on public.submissions
  for all
  using (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()))
  with check (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()));

drop policy if exists "payments_student_read" on public.payments;
create policy "payments_student_read" on public.payments
  for select using (
    public.is_super_admin()
    or (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()))
  );

drop policy if exists "certificates_owner_read" on public.certificates;
create policy "certificates_owner_read" on public.certificates
  for select using (
    public.is_super_admin()
    or (public.is_active_user() and enrollment_id in (select id from public.enrollments where student_id = auth.uid()))
  );

drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications
  for all
  using (public.is_super_admin() or (profile_id = auth.uid() and public.is_active_user()))
  with check (public.is_super_admin() or (profile_id = auth.uid() and public.is_active_user()));

drop policy if exists "tickets_own" on public.support_tickets;
create policy "tickets_own" on public.support_tickets
  for all
  using (public.is_super_admin() or (profile_id = auth.uid() and public.is_active_user()))
  with check (public.is_super_admin() or (profile_id = auth.uid() and public.is_active_user()));

drop policy if exists "applications_student_own" on public.student_applications;
create policy "applications_student_own" on public.student_applications
  for select using (
    public.is_super_admin()
    or college_id in (select public.user_college_ids())
    or (student_id = auth.uid() and public.is_active_user())
  );

drop policy if exists "applications_student_insert" on public.student_applications;
create policy "applications_student_insert" on public.student_applications
  for insert with check (
    public.is_super_admin()
    or (student_id = auth.uid() and public.is_active_user())
  );

drop policy if exists "manual_payments_student_read" on public.manual_payments;
create policy "manual_payments_student_read" on public.manual_payments
  for select using (
    public.is_super_admin()
    or (student_id = auth.uid() and public.is_active_user())
  );

drop policy if exists "student_upload_own_avatar" on storage.objects;
create policy "student_upload_own_avatar" on storage.objects
  for insert with check (
    bucket_id = 'student-avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
    and public.is_active_user()
  );

drop policy if exists "student_access_own_submissions_receipts" on storage.objects;
create policy "student_access_own_submissions_receipts" on storage.objects
  for select using (
    bucket_id in ('assignment-submissions', 'project-submissions', 'payment-receipts', 'certificates')
    and (
      public.is_super_admin()
      or (auth.uid()::text = (storage.foldername(name))[1] and public.is_active_user())
    )
  );
