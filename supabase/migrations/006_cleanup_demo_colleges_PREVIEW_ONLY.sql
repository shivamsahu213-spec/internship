-- ============================================================================
-- SynoStack Campus — SAFE CLEANUP PREVIEW FOR FICTIONAL SEED COLLEGES (006)
-- DO NOT RUN DELETE AUTOMATICALLY without verifying no real records depend on them!
-- ============================================================================

-- Step 1: Preview fictional demo colleges created by legacy 003_seed.sql
select id, name, code, city, state, status, created_at
from public.colleges
where code in ('SIET2026', 'DVCE2026', 'NST2026', 'KWEC2026');

-- Step 2: Confirm ZERO enrollments/memberships reference these fictional colleges
select c.code, count(e.id) as enrollments_count
from public.colleges c
left join public.enrollments e on e.college_id = c.id
where c.code in ('SIET2026', 'DVCE2026', 'NST2026', 'KWEC2026')
group by c.code;

-- Step 3 (Run ONLY after verifying counts above are 0 and approving cleanup):
-- delete from public.colleges
-- where code in ('SIET2026', 'DVCE2026', 'NST2026', 'KWEC2026');
