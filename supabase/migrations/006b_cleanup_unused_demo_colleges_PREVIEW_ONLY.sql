-- ============================================================================
-- 006b_cleanup_unused_demo_colleges_PREVIEW_ONLY.sql
-- Updated Phase 6C safe cleanup preview.
-- EXCLUSION: SIET2026 IS INTENTIONALLY EXCLUDED because ENR-2026-F8660732,
--            1 student_application, and 1 college_membership depend on it!
-- DO NOT RUN DELETE without explicit owner approval and re-checking counts = 0.
-- ============================================================================

-- Step 1: Preview ONLY unused legacy fictional colleges
select id, code, name, city, state, status, registration_link_active, created_at
from public.colleges
where code in ('DVCE2026', 'NST2026', 'KWEC2026')
order by code;

-- Step 2: Re-verify ZERO dependencies across enrollments, applications, memberships, batches
select
  c.code,
  count(distinct e.id) as enrollments_count,
  count(distinct sa.id) as applications_count,
  count(distinct cm.id) as memberships_count,
  count(distinct b.id) as batches_count
from public.colleges c
left join public.enrollments e on e.college_id = c.id
left join public.student_applications sa on sa.college_id = c.id
left join public.college_memberships cm on cm.college_id = c.id
left join public.batches b on b.college_id = c.id
where c.code in ('DVCE2026', 'NST2026', 'KWEC2026')
group by c.code
order by c.code;

-- Step 3 (Execute ONLY after explicit owner approval & confirming all counts above = 0):
-- begin;
-- delete from public.colleges where code in ('DVCE2026', 'NST2026', 'KWEC2026');
-- commit;

-- Separate note: consider disabling SIET2026's registration link via /admin/colleges
-- (registration_link_active = false) so no new students register under a fictional code,
-- while preserving ENR-2026-F8660732 untouched.
