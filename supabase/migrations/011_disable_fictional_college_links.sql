-- ============================================================================
-- 011_disable_fictional_college_links.sql
-- Safe, non-destructive, reversible closure of registration links on the 4
-- legacy fictional colleges (SIET2026, DVCE2026, NST2026, KWEC2026).
--
-- PRESERVES:
--   - SIET2026 record and all associated data (ENR-2026-F8660732, payment, membership)
--   - ENR-2026-1B047FB7 and ENR-2026-F8660732 untouched
--   - DVCE2026, NST2026, KWEC2026 records untouched (delete only via 006b after approval)
--
-- Server-side enforcement verified in:
--   - POST /api/auth/register (returns HTTP 400 when registration_link_active = false)
--   - GET  /api/colleges/validate (returns HTTP 403 when registration_link_active = false)
--
-- Rollback (if ever needed): set registration_link_active = true for the code.
-- ============================================================================

update public.colleges
set registration_link_active = false
where code in ('SIET2026', 'DVCE2026', 'NST2026', 'KWEC2026');

-- Audit record
insert into public.audit_logs (actor_role, action, entity_type, entity_id, details)
values (
  'super_admin',
  'FICTIONAL_COLLEGE_LINKS_DISABLED',
  'colleges',
  'SIET2026,DVCE2026,NST2026,KWEC2026',
  jsonb_build_object('reason', 'Prevent unintended public registrations through legacy seed colleges while preserving SIET2026 records.')
);

-- Verification preview
select code, status, registration_link_active
from public.colleges
where code in ('SIET2026', 'DVCE2026', 'NST2026', 'KWEC2026')
order by code;
