-- ============================================================================
-- SynoStack Campus — Seed Data (Migration 003)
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
