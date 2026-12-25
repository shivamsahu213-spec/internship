-- ============================================================================
-- SynoStack Campus — Phase 2 Migration (004)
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
