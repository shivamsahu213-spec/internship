-- >>> FILE: 001_schema.sql
-- ============================================================================
-- SynoStack Campus â€” Normalized PostgreSQL Schema (Migration 001)
-- Covers all 35 core tables with UUID PKs, FKs, integer paise monetary cols,
-- constraints, indexes, soft deletes, and updated_at triggers.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. roles
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code in (
    'student',
    'college_principal',
    'college_coordinator',
    'mentor',
    'project_manager',
    'super_admin'
  )),
  label text not null,
  description text,
  created_at timestamptz not null default now()
);

-- 2. profiles (links to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role_id uuid references public.roles(id),
  role_code text not null default 'student',
  full_name text not null,
  email text unique not null,
  phone text,
  avatar_url text,
  bio text,
  github_url text,
  linkedin_url text,
  portfolio_url text,
  consent_accepted_at timestamptz,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 3. colleges
create table if not exists public.colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text not null,
  code text unique not null,
  city text not null,
  state text not null,
  website text,
  logo_url text,
  departments text[] not null default '{}',
  status text not null default 'Onboarding' check (status in ('Active', 'MOU Signed', 'Onboarding', 'Pending Review', 'Inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 4. college_memberships (binds college staff/students to a single authorized college)
create table if not exists public.college_memberships (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references public.colleges(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_code text not null check (role_code in ('college_principal', 'college_coordinator', 'student')),
  department text,
  roll_number text,
  semester text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(college_id, profile_id)
);

-- 5. college_partnerships (institutional agreements â€” no personal payouts)
create table if not exists public.college_partnerships (
  id uuid primary key default gen_random_uuid(),
  college_id uuid not null references public.colleges(id) on delete cascade,
  agreement_ref text unique not null,
  status text not null default 'Draft' check (status in ('Draft', 'MOU Signed', 'Active', 'Expired', 'Suspended')),
  valid_from date not null,
  valid_until date not null,
  institution_allocation_paise integer not null check (institution_allocation_paise >= 0),
  company_allocation_paise integer not null check (company_allocation_paise >= 0),
  document_url text,
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. programs
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  is_technical boolean not null default true,
  short_description text not null,
  description text not null,
  eligibility text not null,
  prerequisites text[] not null default '{}',
  duration_months integer not null default 6 check (duration_months > 0),
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  tech_stack text[] not null default '{}',
  learning_objectives text[] not null default '{}',
  skills_acquired text[] not null default '{}',
  mentor_requirements text,
  completion_criteria text[] not null default '{}',
  fee_paise integer not null default 600000 check (fee_paise >= 0),
  company_allocation_paise integer not null default 500000 check (company_allocation_paise >= 0),
  institution_allocation_paise integer not null default 100000 check (institution_allocation_paise >= 0),
  status text not null default 'Draft' check (status in ('Draft', 'Coming Soon', 'Enrollment Open', 'Active', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 7. program_versions
create table if not exists public.program_versions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  version_number integer not null,
  changelog text,
  is_current boolean not null default true,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique(program_id, version_number)
);

-- 8. batches
create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  program_id uuid not null references public.programs(id),
  college_id uuid references public.colleges(id),
  mentor_id uuid references public.profiles(id),
  start_date date not null,
  end_date date not null,
  capacity integer not null default 60 check (capacity > 0),
  current_month integer not null default 1 check (current_month between 1 and 12),
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Active', 'Completed', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. enrollments
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  enrollment_ref text unique not null,
  student_id uuid not null references public.profiles(id),
  college_id uuid references public.colleges(id),
  program_id uuid not null references public.programs(id),
  program_version_id uuid references public.program_versions(id),
  batch_id uuid references public.batches(id),
  partnership_id uuid references public.college_partnerships(id),
  fee_paise integer not null check (fee_paise >= 0),
  status text not null default 'Onboarding' check (status in ('Onboarding', 'Active', 'At Risk', 'Completed', 'Withdrawn')),
  overall_progress_pct numeric(5,2) not null default 0,
  attendance_pct numeric(5,2) not null default 0,
  avg_score_pct numeric(5,2) not null default 0,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 10. curriculum_months
create table if not exists public.curriculum_months (
  id uuid primary key default gen_random_uuid(),
  program_version_id uuid not null references public.program_versions(id) on delete cascade,
  month_number integer not null check (month_number between 1 and 12),
  title text not null,
  theme text,
  outcomes text[] not null default '{}',
  is_active boolean not null default true,
  unique(program_version_id, month_number)
);

-- 11. modules
create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  curriculum_month_id uuid not null references public.curriculum_months(id) on delete cascade,
  order_index integer not null default 1,
  title text not null,
  description text,
  estimated_hours integer not null default 8,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. lessons
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  order_index integer not null default 1,
  title text not null,
  lesson_type text not null check (lesson_type in ('video', 'article', 'markdown', 'pdf', 'external')),
  duration_minutes integer not null default 30,
  summary text,
  content text,
  resource_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 13. prerequisites
create table if not exists public.prerequisites (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  previous_module_id uuid references public.modules(id),
  min_assessment_score numeric(5,2),
  requires_assignment_submission boolean not null default false,
  requires_mentor_approval boolean not null default false,
  min_attendance_pct numeric(5,2),
  release_date date,
  created_at timestamptz not null default now()
);

-- 14. lesson_progress
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text not null default 'In Progress' check (status in ('In Progress', 'Completed')),
  personal_note text,
  is_bookmarked boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(enrollment_id, lesson_id)
);

-- 15. assessments
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.programs(id),
  module_id uuid references public.modules(id),
  round_number integer not null check (round_number between 1 and 12),
  round_name text not null,
  title text not null,
  description text,
  assessment_type text not null check (assessment_type in (
    'mcq','multi_select','short_answer','coding','sql','debugging',
    'file_submission','github_submission','project_submission',
    'case_study','marketing','presentation'
  )),
  pass_score_pct numeric(5,2) not null default 60,
  time_limit_minutes integer not null default 30,
  max_attempts integer not null default 3,
  is_technical boolean not null default true,
  rubric jsonb not null default '[]'::jsonb,
  deadline timestamptz,
  created_at timestamptz not null default now()
);

-- 16. questions
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  prompt text not null,
  question_type text not null check (question_type in ('mcq', 'multi_select', 'short_answer')),
  options jsonb not null default '[]'::jsonb,
  correct_indices integer[] not null default '{}',
  sample_answer text,
  explanation text,
  points integer not null default 10,
  order_index integer not null default 1
);

-- 17. assessment_attempts
create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  attempt_number integer not null default 1,
  score_pct numeric(5,2),
  passed boolean,
  status text not null default 'In Progress' check (status in ('In Progress', 'Submitted', 'Under Review', 'Graded')),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  graded_by uuid references public.profiles(id),
  feedback text
);

-- 18. assessment_answers
create table if not exists public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_indices integer[] default '{}',
  text_answer text,
  code_submission text,
  points_awarded numeric(5,2),
  unique(attempt_id, question_id)
);

-- 19. assignments
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  instructions text not null,
  submission_type text not null check (submission_type in ('file', 'github', 'url', 'text')),
  due_days_offset integer not null default 7,
  max_score numeric(5,2) not null default 100,
  created_at timestamptz not null default now()
);

-- 20. submissions
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  submission_url text,
  file_path text,
  notes text,
  status text not null default 'Submitted' check (status in ('Submitted', 'Under Review', 'Revision Required', 'Approved')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 21. mentor_reviews
create table if not exists public.mentor_reviews (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references public.profiles(id),
  enrollment_id uuid not null references public.enrollments(id),
  submission_id uuid references public.submissions(id),
  attempt_id uuid references public.assessment_attempts(id),
  score numeric(5,2),
  decision text not null check (decision in ('Approved', 'Revision Required', 'Passed', 'Override Unlocked')),
  feedback text not null,
  override_reason text,
  created_at timestamptz not null default now()
);

-- 22. projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  client_context text,
  description text not null,
  tech_stack text[] not null default '{}',
  project_manager_id uuid references public.profiles(id),
  sandbox_notice text,
  repo_url text,
  status text not null default 'Active' check (status in ('Upcoming', 'Active', 'Completed', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 23. project_members
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null check (member_role in ('mentor', 'pm', 'student', 'reviewer')),
  joined_at timestamptz not null default now(),
  unique(project_id, profile_id)
);

-- 24. sprints
create table if not exists public.sprints (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  goal text,
  start_date date not null,
  end_date date not null,
  status text not null default 'Active' check (status in ('Planned', 'Active', 'Completed'))
);

-- 25. tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  task_key text unique not null,
  project_id uuid not null references public.projects(id) on delete cascade,
  sprint_id uuid references public.sprints(id),
  epic_title text,
  title text not null,
  description text,
  task_type text not null check (task_type in ('Feature','Bug','Test Case','Research','Documentation','Design','Marketing')),
  priority text not null check (priority in ('Low','Medium','High','Critical')),
  status text not null default 'To Do' check (status in (
    'Backlog','To Do','In Progress','Submitted','Under Review','Revision Required','Approved','Completed'
  )),
  assignee_id uuid references public.profiles(id),
  reviewer_id uuid references public.profiles(id),
  story_points integer not null default 3,
  due_date date,
  submission_url text,
  submission_note text,
  review_feedback text,
  review_score numeric(5,2),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 26. task_comments
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

-- 27. lectures
create table if not exists public.lectures (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  speaker text not null,
  speaker_org text,
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60,
  program_ids uuid[] not null default '{}',
  batch_ids uuid[] not null default '{}',
  meeting_url text,
  recording_url text,
  resource_url text,
  status text not null default 'Scheduled' check (status in ('Scheduled','Completed','Cancelled')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 28. attendance
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid references public.lectures(id) on delete cascade,
  batch_id uuid references public.batches(id),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  session_date date not null,
  status text not null check (status in ('Present','Absent','Excused')),
  marked_by uuid references public.profiles(id),
  correction_reason text,
  updated_at timestamptz not null default now(),
  unique(lecture_id, enrollment_id)
);

-- 29. payments (integer paise only, idempotent)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id),
  idempotency_key text unique not null,
  provider text not null default 'manual' check (provider in ('manual','manual','demo')),
  provider_order_id text,
  provider_payment_id text unique,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR',
  status text not null default 'Pending' check (status in ('Pending','Authorized','Captured','Failed','Refunded')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 30. refunds
create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  idempotency_key text unique not null,
  provider_refund_id text unique,
  amount_paise integer not null check (amount_paise > 0),
  reason text not null,
  status text not null default 'Requested' check (status in ('Requested','Approved','Processed','Rejected')),
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 31. partnership_ledger (immutable append/status-tracked institutional accounting)
create table if not exists public.partnership_ledger (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text unique not null,
  enrollment_id uuid not null references public.enrollments(id),
  college_id uuid not null references public.colleges(id),
  partnership_id uuid not null references public.college_partnerships(id),
  payment_id uuid references public.payments(id),
  program_fee_paise integer not null check (program_fee_paise >= 0),
  amount_received_paise integer not null default 0 check (amount_received_paise >= 0),
  refund_amount_paise integer not null default 0 check (refund_amount_paise >= 0),
  company_allocation_paise integer not null check (company_allocation_paise >= 0),
  institution_allocation_paise integer not null check (institution_allocation_paise >= 0),
  eligibility_status text not null default 'Pending Conditions' check (eligibility_status in ('Pending Conditions','Eligible','Ineligible')),
  settlement_status text not null default 'Pending' check (settlement_status in ('Pending','Eligible','Approved','Settled','Reversed','Disputed')),
  settlement_date date,
  transaction_ref text unique not null,
  notes text,
  audit_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 32. certificates
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text unique not null,
  enrollment_id uuid not null references public.enrollments(id),
  student_name text not null,
  college_name text,
  program_title text not null,
  duration_text text not null,
  completion_date date not null,
  signatory_name text not null,
  signatory_title text not null,
  skills_covered text[] not null default '{}',
  final_score_pct numeric(5,2),
  attendance_pct numeric(5,2),
  status text not null default 'Valid' check (status in ('Pending Review','Valid','Revoked')),
  is_demo boolean not null default false,
  issued_at timestamptz not null default now(),
  revoked_reason text
);

-- 33. announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null check (audience in ('All','Students','Colleges','Mentors')),
  college_id uuid references public.colleges(id),
  priority text not null default 'Normal' check (priority in ('Normal','Important')),
  author_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 34. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  href text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 35. support_tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id),
  college_id uuid references public.colleges(id),
  subject text not null,
  category text not null check (category in ('Technical','Curriculum','Attendance','Certificate','General')),
  priority text not null default 'Medium' check (priority in ('Low','Medium','High')),
  status text not null default 'Open' check (status in ('Open','In Review','Resolved')),
  message text not null,
  reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 36. audit_logs (immutable)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  actor_role text,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 37. platform_settings
create table if not exists public.platform_settings (
  id text primary key default 'default',
  brand_name text not null default 'SynoStack Campus',
  tagline text not null default 'Learn. Build. Experience.',
  default_fee_paise integer not null default 600000,
  company_allocation_paise integer not null default 500000,
  institution_allocation_paise integer not null default 100000,
  default_duration_months integer not null default 6,
  min_attendance_for_certificate numeric(5,2) not null default 75,
  min_avg_score_for_certificate numeric(5,2) not null default 60,
  payments_enabled boolean not null default false,
  ai_assistant_enabled boolean not null default false,
  judge0_enabled boolean not null default false,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- Performance indexes
create index if not exists idx_enrollments_student on public.enrollments(student_id);
create index if not exists idx_enrollments_college on public.enrollments(college_id);
create index if not exists idx_enrollments_batch on public.enrollments(batch_id);
create index if not exists idx_tasks_project_status on public.tasks(project_id, status);
create index if not exists idx_tasks_assignee on public.tasks(assignee_id);
create index if not exists idx_ledger_college on public.partnership_ledger(college_id, settlement_status);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
create index if not exists idx_notifications_profile on public.notifications(profile_id, is_read);
create index if not exists idx_memberships_college_profile on public.college_memberships(college_id, profile_id);

-- Updated-at triggers
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_colleges_updated before update on public.colleges for each row execute function public.set_updated_at();
create trigger trg_programs_updated before update on public.programs for each row execute function public.set_updated_at();
create trigger trg_enrollments_updated before update on public.enrollments for each row execute function public.set_updated_at();
create trigger trg_tasks_updated before update on public.tasks for each row execute function public.set_updated_at();
create trigger trg_payments_updated before update on public.payments for each row execute function public.set_updated_at();

-- Prevent destructive deletion of audit logs & ledger entries
create or replace function public.prevent_immutable_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Immutable record cannot be deleted. Use reversal/adjustment entries instead.';
end;
$$;

create trigger trg_audit_logs_no_delete before delete on public.audit_logs for each row execute function public.prevent_immutable_delete();
create trigger trg_ledger_no_delete before delete on public.partnership_ledger for each row execute function public.prevent_immutable_delete();


-- >>> FILE: 002_rls.sql
-- ============================================================================
-- SynoStack Campus â€” Row Level Security (RLS) Policy Matrix (Migration 002)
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


-- >>> FILE: 003_seed.sql
-- ============================================================================
-- SynoStack Campus â€” Seed Data (Migration 003)
-- Fictional demonstration seed rows only. Safe for local/staging Supabase.
-- ============================================================================

insert into public.roles (code, label, description) values
  ('student', 'Student', 'Enrolled intern accessing LMS, roadmap, assessments, and assigned projects'),
  ('college_principal', 'College Principal / TPO', 'Authorized institutional executive viewing only their own college analytics and ledger'),
  ('college_coordinator', 'Faculty Coordinator', 'Authorized college faculty monitoring assigned departments and students'),
  ('mentor', 'Mentor / Trainer', 'Industry mentor reviewing tasks, assessments, lectures, and assigned batches'),
  ('project_manager', 'Project Manager', 'Manages live project sprints, backlogs, and team assignments'),
  ('super_admin', 'Super Administrator', 'Full platform configuration, governance, and audit access')
on conflict (code) do nothing;

insert into public.platform_settings (
  id, brand_name, tagline, default_fee_paise, company_allocation_paise,
  institution_allocation_paise, default_duration_months,
  min_attendance_for_certificate, min_avg_score_for_certificate,
  payments_enabled, ai_assistant_enabled, judge0_enabled
) values (
  'default', 'SynoStack Campus', 'Learn. Build. Experience.',
  600000, 500000, 100000, 6, 75, 60, false, false, false
) on conflict (id) do nothing;

insert into public.colleges (name, short_name, code, city, state, departments, status) values
  ('Sahyadri Institute of Engineering & Technology', 'SIET', 'SIET2026', 'Pune', 'Maharashtra', array['CSE','IT','AI&DS','ECE','BBA'], 'Active'),
  ('Deccan Valley College of Engineering', 'DVCE', 'DVCE2026', 'Hyderabad', 'Telangana', array['CSE','IT','ECE','MBA'], 'Active'),
  ('Narmada School of Technology', 'NST', 'NST2026', 'Indore', 'Madhya Pradesh', array['CSE','IT','Mechanical','BCom'], 'MOU Signed'),
  ('Kaveri Women''s Engineering College', 'KWEC', 'KWEC2026', 'Bengaluru', 'Karnataka', array['CSE','IS','AI&ML','Management'], 'Onboarding')
on conflict (code) do nothing;


-- >>> FILE: 004_phase2_manual_payments_statuses_storage.sql
-- ============================================================================
-- SynoStack Campus â€” Phase 2 Migration (004)
-- Adds separate lifecycle statuses, student applications, manual offline
-- payment verification (NO payment gateways), institutional settlements,
-- storage bucket RLS policies, and idempotent activation/payment functions.
-- Safe & repeatable (idempotent DDL).
-- ============================================================================

-- 1. Separate Account Status on profiles
alter table public.profiles
  add column if not exists account_status text not null default 'Active'
    check (account_status in ('Invited', 'Active', 'Suspended', 'Disabled')),
  add column if not exists university text,
  add column if not exists degree text,
  add column if not exists department text,
  add column if not exists academic_year text,
  add column if not exists semester text,
  add column if not exists graduation_year integer,
  add column if not exists college_code_entered text;

-- 2. Separate Registration Link Toggle & Onboarding Fields on colleges
alter table public.colleges
  add column if not exists university_affiliation text,
  add column if not exists address text,
  add column if not exists principal_name text,
  add column if not exists placement_officer_name text,
  add column if not exists contact_email text,
  add column if not exists contact_phone text,
  add column if not exists partnership_start_date date,
  add column if not exists agreement_document_url text,
  add column if not exists approved_allocation_paise integer not null default 100000,
  add column if not exists relationship_manager_id uuid references public.profiles(id),
  add column if not exists registration_link_active boolean not null default true;

-- 3. Student Applications (separate from account, payment & enrollment!)
create table if not exists public.student_applications (
  id uuid primary key default gen_random_uuid(),
  application_ref text unique not null,
  student_id uuid not null references public.profiles(id) on delete cascade,
  college_id uuid references public.colleges(id),
  college_code_entered text,
  program_id uuid references public.programs(id),
  preferred_domain text not null,
  university text,
  degree text not null,
  department text not null,
  academic_year text not null,
  semester text not null,
  graduation_year integer not null,
  application_status text not null default 'Submitted'
    check (application_status in ('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Withdrawn')),
  consent_accepted boolean not null default true,
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applications_student on public.student_applications(student_id);
create index if not exists idx_applications_college on public.student_applications(college_id);
create index if not exists idx_applications_status on public.student_applications(application_status);

drop trigger if exists trg_applications_updated on public.student_applications;
create trigger trg_applications_updated before update on public.student_applications
  for each row execute function public.set_updated_at();

-- 4. Separate Lifecycle Statuses on enrollments + snapshot of fee/allocation rules
alter table public.enrollments
  add column if not exists application_id uuid references public.student_applications(id),
  add column if not exists mentor_id uuid references public.profiles(id),
  add column if not exists start_date date,
  add column if not exists end_date date,
  add column if not exists enrollment_status text not null default 'Pending Activation'
    check (enrollment_status in ('Pending Activation', 'Active', 'On Hold', 'Completed', 'Cancelled', 'Withdrawn')),
  add column if not exists payment_status text not null default 'Pending'
    check (payment_status in ('Pending', 'Partially Paid', 'Paid', 'Waived', 'Refunded', 'Partially Refunded')),
  add column if not exists academic_progress_status text not null default 'Not Started'
    check (academic_progress_status in ('Not Started', 'In Progress', 'Under Review', 'Completed')),
  add column if not exists company_allocation_snapshot_paise integer not null default 500000,
  add column if not exists institution_allocation_snapshot_paise integer not null default 100000,
  add column if not exists activated_by uuid references public.profiles(id),
  add column if not exists activated_at timestamptz;

-- 5. Manual Offline Payments (NO payment gateways!)
create table if not exists public.manual_payments (
  id uuid primary key default gen_random_uuid(),
  payment_ref text unique not null,
  student_id uuid not null references public.profiles(id),
  enrollment_id uuid references public.enrollments(id),
  college_id uuid references public.colleges(id),
  program_id uuid references public.programs(id),
  original_fee_paise integer not null check (original_fee_paise >= 0),
  approved_discount_paise integer not null default 0 check (approved_discount_paise >= 0),
  waiver_amount_paise integer not null default 0 check (waiver_amount_paise >= 0),
  final_payable_paise integer not null check (final_payable_paise >= 0),
  amount_received_paise integer not null default 0 check (amount_received_paise >= 0),
  refunded_amount_paise integer not null default 0 check (refunded_amount_paise >= 0),
  outstanding_paise integer generated always as (greatest(0, final_payable_paise - amount_received_paise)) stored,
  payment_method text not null check (payment_method in ('UPI', 'Bank Transfer', 'Cash', 'Cheque', 'Demand Draft', 'Waiver', 'Other')),
  transaction_ref text,
  payment_date date not null default current_date,
  receipt_path text,
  verification_status text not null default 'Pending'
    check (verification_status in ('Pending', 'Verified', 'Rejected', 'Refunded', 'Partially Refunded')),
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  admin_notes text,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prevent duplicate verified UTR / transaction references (when non-empty)
create unique index if not exists idx_manual_payments_unique_txref
  on public.manual_payments(lower(transaction_ref))
  where transaction_ref is not null and btrim(transaction_ref) <> '' and verification_status <> 'Rejected';

drop trigger if exists trg_manual_payments_updated on public.manual_payments;
create trigger trg_manual_payments_updated before update on public.manual_payments
  for each row execute function public.set_updated_at();

-- 6. Institutional Settlement Records (Manual offline payouts to approved college agreements only)
create table if not exists public.institutional_settlements (
  id uuid primary key default gen_random_uuid(),
  settlement_ref text unique not null,
  college_id uuid not null references public.colleges(id),
  partnership_id uuid references public.college_partnerships(id),
  amount_paise integer not null check (amount_paise > 0),
  settlement_date date not null,
  settlement_method text not null check (settlement_method in ('Bank Transfer', 'NEFT', 'RTGS', 'IMPS', 'Cheque', 'Demand Draft', 'Other')),
  transaction_ref text not null,
  acknowledgment_path text,
  notes text,
  recorded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 7. Remove legacy payment gateway flag semantics cleanly from platform_settings
alter table public.platform_settings
  alter column brand_name set default 'SynoStack Campus',
  alter column payments_enabled set default false;

update public.platform_settings
  set brand_name = 'SynoStack Campus',
      payments_enabled = false
  where id = 'default';

-- 8. RLS for new Phase 2 tables
alter table public.student_applications enable row level security;
alter table public.manual_payments enable row level security;
alter table public.institutional_settlements enable row level security;

drop policy if exists "applications_student_own" on public.student_applications;
create policy "applications_student_own" on public.student_applications
  for select using (student_id = auth.uid() or public.is_super_admin() or college_id in (select public.user_college_ids()));

drop policy if exists "applications_student_insert" on public.student_applications;
create policy "applications_student_insert" on public.student_applications
  for insert with check (student_id = auth.uid() or public.is_super_admin());

drop policy if exists "applications_admin_all" on public.student_applications;
create policy "applications_admin_all" on public.student_applications
  for all using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists "manual_payments_student_read" on public.manual_payments;
create policy "manual_payments_student_read" on public.manual_payments
  for select using (student_id = auth.uid() or public.is_super_admin());

drop policy if exists "manual_payments_admin_all" on public.manual_payments;
create policy "manual_payments_admin_all" on public.manual_payments
  for all using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists "settlements_college_read" on public.institutional_settlements;
create policy "settlements_college_read" on public.institutional_settlements
  for select using (college_id in (select public.user_college_ids()) or public.is_super_admin());

drop policy if exists "settlements_admin_write" on public.institutional_settlements;
create policy "settlements_admin_write" on public.institutional_settlements
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- 9. Storage RLS Policies (for buckets created in Supabase Storage)
drop policy if exists "public_read_avatars_logos" on storage.objects;
create policy "public_read_avatars_logos" on storage.objects
  for select using (bucket_id in ('student-avatars', 'college-logos'));

drop policy if exists "student_upload_own_avatar" on storage.objects;
create policy "student_upload_own_avatar" on storage.objects
  for insert with check (
    bucket_id = 'student-avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "student_access_own_submissions_receipts" on storage.objects;
create policy "student_access_own_submissions_receipts" on storage.objects
  for select using (
    bucket_id in ('assignment-submissions', 'project-submissions', 'payment-receipts', 'certificates')
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_super_admin())
  );

drop policy if exists "admin_all_storage" on storage.objects;
create policy "admin_all_storage" on storage.objects
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- 10. Idempotent Enrollment Activation Function (prevents duplicate allocations)
create or replace function public.activate_enrollment_idempotent(
  p_enrollment_id uuid,
  p_admin_id uuid,
  p_batch_id uuid default null,
  p_mentor_id uuid default null,
  p_start_date date default current_date,
  p_end_date date default (current_date + interval '6 months')::date
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_enr public.enrollments%rowtype;
  v_partnership public.college_partnerships%rowtype;
  v_ledger_id uuid;
begin
  select * into v_enr from public.enrollments where id = p_enrollment_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Enrollment not found');
  end if;

  if v_enr.payment_status not in ('Paid', 'Waived') then
    return jsonb_build_object('ok', false, 'error', 'Payment must be verified (Paid or Waived) before activating enrollment');
  end if;

  update public.enrollments
  set enrollment_status = 'Active',
      status = 'Active',
      academic_progress_status = case when academic_progress_status = 'Not Started' then 'In Progress' else academic_progress_status end,
      batch_id = coalesce(p_batch_id, batch_id),
      mentor_id = coalesce(p_mentor_id, mentor_id),
      start_date = coalesce(p_start_date, start_date),
      end_date = coalesce(p_end_date, end_date),
      activated_by = p_admin_id,
      activated_at = coalesce(activated_at, now())
  where id = p_enrollment_id;

  -- Record eligible institutional allocation ONCE if valid agreement exists and fee paid
  if v_enr.college_id is not null and v_enr.payment_status = 'Paid' then
    select * into v_partnership
    from public.college_partnerships
    where college_id = v_enr.college_id and status in ('Active', 'MOU Signed')
    order by created_at desc
    limit 1;

    if found then
      insert into public.partnership_ledger (
        idempotency_key,
        enrollment_id,
        college_id,
        partnership_id,
        program_fee_paise,
        amount_received_paise,
        refund_amount_paise,
        company_allocation_paise,
        institution_allocation_paise,
        eligibility_status,
        settlement_status,
        transaction_ref,
        notes,
        audit_history
      ) values (
        'ACT-LEDGER-' || p_enrollment_id::text,
        p_enrollment_id,
        v_enr.college_id,
        v_partnership.id,
        v_enr.fee_paise,
        v_enr.fee_paise,
        0,
        v_enr.company_allocation_snapshot_paise,
        v_enr.institution_allocation_snapshot_paise,
        'Eligible',
        'Eligible',
        'TXN-ELIG-' || substr(replace(p_enrollment_id::text, '-', ''), 1, 10),
        'Auto-recorded once upon verified manual payment and enrollment activation.',
        jsonb_build_array(jsonb_build_object('action', 'Eligible allocation created', 'actor', p_admin_id::text, 'timestamp', now()))
      )
      on conflict (idempotency_key) do nothing
      returning id into v_ledger_id;
    end if;
  end if;

  insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  values (p_admin_id, 'super_admin', 'ENROLLMENT_ACTIVATED', 'enrollment', p_enrollment_id::text,
          jsonb_build_object('batch_id', p_batch_id, 'mentor_id', p_mentor_id, 'ledger_created', v_ledger_id is not null));

  return jsonb_build_object('ok', true, 'enrollment_id', p_enrollment_id, 'ledger_id', v_ledger_id);
end;
$$;

