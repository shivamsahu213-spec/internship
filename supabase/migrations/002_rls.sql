-- ============================================================================
-- CynoStack Campus — Row Level Security (RLS) Policy Matrix (Migration 002)
-- Enforces strict cross-college, cross-student, mentor, and admin isolation.
-- ============================================================================

-- Helper functions (security definer, stable)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role_code from public.profiles where id = auth.uid() and deleted_at is null limit 1;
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
  select college_id
  from public.college_memberships
  where profile_id = auth.uid()
    and is_active = true
    and role_code in ('college_principal', 'college_coordinator');
$$;

create or replace function public.mentor_batch_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.batches where mentor_id = auth.uid();
$$;

create or replace function public.mentor_project_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select project_id
  from public.project_members
  where profile_id = auth.uid() and member_role in ('mentor', 'pm', 'reviewer');
$$;

-- Enable RLS on all sensitive tables
alter table public.profiles enable row level security;
alter table public.colleges enable row level security;
alter table public.college_memberships enable row level security;
alter table public.college_partnerships enable row level security;
alter table public.programs enable row level security;
alter table public.batches enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.submissions enable row level security;
alter table public.mentor_reviews enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.lectures enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.partnership_ledger enable row level security;
alter table public.certificates enable row level security;
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.audit_logs enable row level security;
alter table public.platform_settings enable row level security;

-- Public catalog read (programs & public settings only)
create policy "programs_public_read" on public.programs
  for select using (status in ('Coming Soon', 'Enrollment Open', 'Active') or public.is_super_admin());
create policy "programs_admin_write" on public.programs
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Profiles: self read/update (cannot self-escalate role_code), admin full
create policy "profiles_self_read" on public.profiles
  for select using (id = auth.uid() or public.is_super_admin());
create policy "profiles_self_update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role_code = (select role_code from public.profiles where id = auth.uid()));
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Colleges: college members read only their own college; admin all
create policy "colleges_tenant_read" on public.colleges
  for select using (id in (select public.user_college_ids()) or public.is_super_admin());
create policy "colleges_admin_write" on public.colleges
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Partnerships: strictly scoped to college or admin
create policy "partnerships_tenant_read" on public.college_partnerships
  for select using (college_id in (select public.user_college_ids()) or public.is_super_admin());
create policy "partnerships_admin_write" on public.college_partnerships
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Enrollments: student own | college own students | mentor assigned batches | admin all
create policy "enrollments_student_read" on public.enrollments
  for select using (student_id = auth.uid());
create policy "enrollments_college_read" on public.enrollments
  for select using (college_id in (select public.user_college_ids()));
create policy "enrollments_mentor_read" on public.enrollments
  for select using (batch_id in (select public.mentor_batch_ids()));
create policy "enrollments_admin_all" on public.enrollments
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Lesson progress: student own | mentor assigned batch | admin
create policy "lesson_progress_student_all" on public.lesson_progress
  for all using (enrollment_id in (select id from public.enrollments where student_id = auth.uid()));
create policy "lesson_progress_mentor_read" on public.lesson_progress
  for select using (enrollment_id in (select id from public.enrollments where batch_id in (select public.mentor_batch_ids())));
create policy "lesson_progress_admin_all" on public.lesson_progress
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Assessment attempts: student own | mentor assigned | college read | admin
create policy "attempts_student_own" on public.assessment_attempts
  for all using (enrollment_id in (select id from public.enrollments where student_id = auth.uid()));
create policy "attempts_mentor_read" on public.assessment_attempts
  for select using (enrollment_id in (select id from public.enrollments where batch_id in (select public.mentor_batch_ids())));
create policy "attempts_college_read" on public.assessment_attempts
  for select using (enrollment_id in (select id from public.enrollments where college_id in (select public.user_college_ids())));
create policy "attempts_admin_all" on public.assessment_attempts
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Submissions & Mentor Reviews
create policy "submissions_student_own" on public.submissions
  for all using (enrollment_id in (select id from public.enrollments where student_id = auth.uid()));
create policy "submissions_mentor_read_update" on public.submissions
  for select using (enrollment_id in (select id from public.enrollments where batch_id in (select public.mentor_batch_ids())));
create policy "reviews_mentor_insert" on public.mentor_reviews
  for insert with check (mentor_id = auth.uid() or public.is_super_admin());
create policy "reviews_student_read" on public.mentor_reviews
  for select using (enrollment_id in (select id from public.enrollments where student_id = auth.uid()) or mentor_id = auth.uid() or public.is_super_admin());

-- Projects & Tasks: project members only + admin
create policy "tasks_member_read" on public.tasks
  for select using (
    project_id in (select project_id from public.project_members where profile_id = auth.uid())
    or assignee_id = auth.uid()
    or public.is_super_admin()
  );
create policy "tasks_student_update_own" on public.tasks
  for update using (assignee_id = auth.uid() or project_id in (select public.mentor_project_ids()) or public.is_super_admin());

-- Payments & Refunds: student read own | admin all (writes via server service-role webhooks)
create policy "payments_student_read" on public.payments
  for select using (enrollment_id in (select id from public.enrollments where student_id = auth.uid()) or public.is_super_admin());
create policy "payments_admin_all" on public.payments
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Institutional Partnership Ledger: strictly authorized college or super_admin
create policy "ledger_college_read" on public.partnership_ledger
  for select using (college_id in (select public.user_college_ids()) or public.is_super_admin());
create policy "ledger_admin_write" on public.partnership_ledger
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Certificates: public verification by exact code (handled via security definer RPC in app), owner/admin select
create policy "certificates_owner_read" on public.certificates
  for select using (
    enrollment_id in (select id from public.enrollments where student_id = auth.uid())
    or public.is_super_admin()
  );
create policy "certificates_admin_write" on public.certificates
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Notifications & Support Tickets
create policy "notifications_own" on public.notifications
  for all using (profile_id = auth.uid() or public.is_super_admin());
create policy "tickets_own" on public.support_tickets
  for all using (profile_id = auth.uid() or public.is_super_admin());

-- Audit logs: append-only for authenticated system actions, read for super_admin only
create policy "audit_admin_read" on public.audit_logs
  for select using (public.is_super_admin());
create policy "audit_admin_insert" on public.audit_logs
  for insert with check (public.is_super_admin() or auth.uid() = actor_id);

-- Platform settings: read for authenticated, write only super_admin
create policy "settings_admin_all" on public.platform_settings
  for all using (public.is_super_admin()) with check (public.is_super_admin());
