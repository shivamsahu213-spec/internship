-- ============================================================================
-- 009_concurrency_and_integrity_guards.sql
-- Hardens database-level authorization, concurrency, and financial integrity:
--   1. Revokes direct EXECUTE on activate_enrollment_idempotent from public/anon/authenticated
--   2. Adds internal Active super_admin check + row-locked batch capacity guard
--   3. Adds DB CHECK preventing manual_payments.refunded_amount_paise > amount_received_paise
--   4. Adds unique partial index ensuring at most ONE is_current=true version per program
-- All changes are non-destructive and safe to run on staging & production.
-- ============================================================================

-- 1. Enforce at most one current curriculum version per program (prevents concurrent publish races)
create unique index if not exists idx_program_versions_one_current
  on public.program_versions (program_id)
  where is_current = true;

-- 2. Enforce refunded_amount_paise <= amount_received_paise at PostgreSQL level
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_manual_payments_refund_le_received'
      and conrelid = 'public.manual_payments'::regclass
  ) then
    alter table public.manual_payments
      add constraint chk_manual_payments_refund_le_received
      check (refunded_amount_paise <= amount_received_paise);
  end if;
end $$;

-- 3. Harden activate_enrollment_idempotent: internal admin check + batch seat row lock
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
  v_batch public.batches%rowtype;
  v_target_batch_id uuid;
  v_active_count integer;
  v_partnership public.college_partnerships%rowtype;
  v_ledger_id uuid;
begin
  -- Defense-in-depth authorization check
  if not exists (
    select 1 from public.profiles
    where id = p_admin_id
      and role_code = 'super_admin'
      and account_status = 'Active'
  ) then
    return jsonb_build_object('ok', false, 'error', 'Unauthorized activator account');
  end if;

  select * into v_enr from public.enrollments where id = p_enrollment_id for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'Enrollment not found');
  end if;

  if v_enr.payment_status not in ('Paid', 'Waived') then
    return jsonb_build_object('ok', false, 'error', 'Payment must be verified (Paid or Waived) before activating enrollment');
  end if;

  -- Lock target batch row and enforce remaining seat capacity atomically
  v_target_batch_id := coalesce(p_batch_id, v_enr.batch_id);
  if v_target_batch_id is not null then
    select * into v_batch from public.batches where id = v_target_batch_id for update;
    if not found or v_batch.program_id <> v_enr.program_id then
      return jsonb_build_object('ok', false, 'error', 'Batch not found or mismatched program');
    end if;

    select count(*) into v_active_count
    from public.enrollments
    where batch_id = v_target_batch_id
      and enrollment_status = 'Active'
      and id <> p_enrollment_id;

    if v_active_count >= v_batch.capacity then
      return jsonb_build_object('ok', false, 'error', format('Batch at maximum capacity (%s/%s)', v_active_count, v_batch.capacity));
    end if;
  end if;

  update public.enrollments
  set enrollment_status = 'Active',
      status = 'Active',
      academic_progress_status = case when academic_progress_status = 'Not Started' then 'In Progress' else academic_progress_status end,
      batch_id = v_target_batch_id,
      mentor_id = coalesce(p_mentor_id, mentor_id),
      start_date = coalesce(p_start_date, start_date),
      end_date = coalesce(p_end_date, end_date),
      activated_by = p_admin_id,
      activated_at = coalesce(activated_at, now())
  where id = p_enrollment_id;

  -- Idempotent single institutional allocation entry (on conflict do nothing)
  if v_enr.college_id is not null and v_enr.payment_status = 'Paid' then
    select * into v_partnership
    from public.college_partnerships
    where college_id = v_enr.college_id and status in ('Active', 'MOU Signed')
    order by created_at desc
    limit 1;

    if found then
      insert into public.partnership_ledger (
        idempotency_key, enrollment_id, college_id, partnership_id,
        program_fee_paise, amount_received_paise, refund_amount_paise,
        company_allocation_paise, institution_allocation_paise,
        eligibility_status, settlement_status, transaction_ref, notes, audit_history
      ) values (
        'ACT-LEDGER-' || p_enrollment_id::text, p_enrollment_id, v_enr.college_id, v_partnership.id,
        v_enr.fee_paise, v_enr.fee_paise, 0,
        v_enr.company_allocation_snapshot_paise, v_enr.institution_allocation_snapshot_paise,
        'Eligible', 'Eligible', 'TXN-ELIG-' || substr(replace(p_enrollment_id::text, '-', ''), 1, 10),
        'Auto-recorded once upon verified manual payment and enrollment activation.',
        jsonb_build_array(jsonb_build_object('action', 'Eligible allocation created', 'actor', p_admin_id::text, 'timestamp', now()))
      )
      on conflict (idempotency_key) do nothing
      returning id into v_ledger_id;
    end if;
  end if;

  insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  values (p_admin_id, 'super_admin', 'ENROLLMENT_ACTIVATED', 'enrollment', p_enrollment_id::text,
          jsonb_build_object('batch_id', v_target_batch_id, 'mentor_id', p_mentor_id, 'ledger_created', v_ledger_id is not null));

  return jsonb_build_object('ok', true, 'enrollment_id', p_enrollment_id, 'ledger_id', v_ledger_id);
end;
$$;

-- CRITICAL: Revoke direct RPC execution from public/anon/authenticated
revoke all on function public.activate_enrollment_idempotent(uuid, uuid, uuid, uuid, date, date) from public, anon, authenticated;
grant execute on function public.activate_enrollment_idempotent(uuid, uuid, uuid, uuid, date, date) to service_role;
