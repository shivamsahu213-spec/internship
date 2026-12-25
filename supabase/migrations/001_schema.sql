-- ============================================================================
-- CynoStack Campus — Normalized PostgreSQL Schema (Migration 001)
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

-- 5. college_partnerships (institutional agreements — no personal payouts)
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
  provider text not null default 'razorpay' check (provider in ('razorpay','manual','demo')),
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
  brand_name text not null default 'CynoStack Campus',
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
