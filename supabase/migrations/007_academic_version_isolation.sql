-- 007_academic_version_isolation.sql
-- Non-destructive migration adding explicit curriculum version references
-- across assessments, project templates, and enrollments.
-- Safe to run on production with existing v1/v2 records (all new columns nullable).

alter table public.assessments
  add column if not exists program_version_id uuid references public.program_versions(id) on delete restrict;

alter table public.projects
  add column if not exists program_id uuid references public.programs(id) on delete set null,
  add column if not exists program_version_id uuid references public.program_versions(id) on delete set null;

alter table public.enrollments
  add column if not exists program_version_id uuid references public.program_versions(id) on delete restrict;

create index if not exists idx_assessments_program_version
  on public.assessments (program_id, program_version_id, round_number);

create index if not exists idx_projects_program_version
  on public.projects (program_id, program_version_id, is_template);

create index if not exists idx_enrollments_program_version
  on public.enrollments (program_id, program_version_id);

-- Backfill existing enrollments to their program's current published version where unset.
update public.enrollments e
set program_version_id = pv.id
from public.program_versions pv
where e.program_id = pv.program_id
  and pv.is_current = true
  and e.program_version_id is null;

-- Backfill v2 assessments (anchored via module_id -> curriculum_months -> program_version_id)
update public.assessments a
set program_version_id = cm.program_version_id
from public.modules m
join public.curriculum_months cm on cm.id = m.curriculum_month_id
where a.module_id = m.id
  and a.program_version_id is null;

-- Backfill unanchored legacy v1 assessments (module_id is null) to current published v1
update public.assessments a
set program_version_id = pv.id
from public.program_versions pv
where a.program_id = pv.program_id
  and pv.is_current = true
  and a.module_id is null
  and a.program_version_id is null;

-- Note: Until this migration is applied in Supabase SQL Editor, runtime isolation
-- is strictly enforced via assessments.module_id -> modules.is_active +
-- curriculum_months.program_version_id inside API route handlers and seed scripts.
