-- ============================================================================
-- SynoStack Campus — Phase 3 Migration (005)
-- Adds partnership_inquiries, project template flag, weekly objectives,
-- server-only assessment answer keys, and Under Review program status.
-- Safe & repeatable. Does NOT delete any existing records.
-- ============================================================================

-- 1. Support 'Under Review' status on programs
alter table public.programs drop constraint if exists programs_status_check;
alter table public.programs add constraint programs_status_check
  check (status in ('Draft', 'Under Review', 'Coming Soon', 'Enrollment Open', 'Active', 'Archived'));

-- 2. Add 24-week curriculum framework & career relevance columns on programs
alter table public.programs
  add column if not exists career_relevance text,
  add column if not exists mini_project_requirements text,
  add column if not exists capstone_requirements text,
  add column if not exists evaluation_rubrics jsonb not null default '[]'::jsonb,
  add column if not exists weekly_framework jsonb not null default '[]'::jsonb;

-- 3. Distinguish project templates from active assigned projects
alter table public.projects
  add column if not exists is_template boolean not null default false;

-- 4. Practice vs Formal assessments & AI disclosure flag
alter table public.assessments
  add column if not exists is_practice boolean not null default false,
  add column if not exists ai_disclosure_required boolean not null default true,
  add column if not exists dataset_version text;

-- 5. Server-only answer keys (strictly inaccessible to authenticated students!)
create table if not exists public.assessment_answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_indices integer[] not null default '{}',
  hidden_test_cases jsonb not null default '[]'::jsonb,
  model_answer text,
  updated_at timestamptz not null default now()
);

alter table public.assessment_answer_keys enable row level security;
drop policy if exists "answer_keys_admin_mentor_only" on public.assessment_answer_keys;
create policy "answer_keys_admin_mentor_only" on public.assessment_answer_keys
  for all using (public.is_super_admin()) with check (public.is_super_admin());

-- 6. Real partnership inquiries table (public insert, admin read)
create table if not exists public.partnership_inquiries (
  id uuid primary key default gen_random_uuid(),
  college_name text not null,
  contact_name text not null,
  designation text not null,
  email text not null,
  phone text,
  city text,
  estimated_students integer,
  preferred_programs text,
  message text,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Demo Scheduled', 'Converted', 'Closed')),
  created_at timestamptz not null default now()
);

alter table public.partnership_inquiries enable row level security;
drop policy if exists "inquiries_admin_read" on public.partnership_inquiries;
create policy "inquiries_admin_read" on public.partnership_inquiries
  for select using (public.is_super_admin());
drop policy if exists "inquiries_public_insert" on public.partnership_inquiries;
create policy "inquiries_public_insert" on public.partnership_inquiries
  for insert with check (true);
