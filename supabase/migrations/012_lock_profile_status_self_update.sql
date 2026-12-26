-- ============================================================================
-- 012_lock_profile_status_self_update.sql
-- Tiny forward-only RLS patch closing the direct auth.uid() self-update gap:
-- Prevents Suspended/Disabled users from self-updating profiles.account_status
-- back to 'Active' (or changing role_code) via direct PostgREST PATCH.
-- Safe, non-destructive, and reversible.
-- ============================================================================

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update
  using (
    id = auth.uid()
    and account_status = 'Active'
    and deleted_at is null
  )
  with check (
    id = auth.uid()
    and account_status = 'Active'
    and deleted_at is null
    and role_code = (select p.role_code from public.profiles p where p.id = auth.uid())
  );

-- Also guard direct auth.uid() student/mentor write policies against suspended accounts
drop policy if exists "reviews_mentor_insert" on public.mentor_reviews;
create policy "reviews_mentor_insert" on public.mentor_reviews
  for insert
  with check (
    (mentor_id = auth.uid() and public.current_user_role() in ('mentor', 'project_manager'))
    or public.is_super_admin()
  );

drop policy if exists "tasks_student_update_own" on public.tasks;
create policy "tasks_student_update_own" on public.tasks
  for update
  using (
    (assignee_id = auth.uid() and public.current_user_role() is not null)
    or project_id in (select public.mentor_project_ids())
    or public.is_super_admin()
  );

drop policy if exists "audit_admin_insert" on public.audit_logs;
create policy "audit_admin_insert" on public.audit_logs
  for insert
  with check (
    public.is_super_admin()
    or (auth.uid() = actor_id and public.current_user_role() is not null)
  );
