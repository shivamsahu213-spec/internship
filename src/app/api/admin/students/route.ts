import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { getAppUrl } from "@/lib/config";

const createStudentSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(20),
  collegeId: z.string().uuid().optional().nullable(),
  department: z.string().min(1).max(80).default("CSE"),
  semester: z.string().min(1).max(40).default("Sem 6"),
  programId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  mentorId: z.string().uuid().optional().nullable(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  paymentMethod: z.enum(["UPI", "Bank Transfer", "Cash", "Cheque", "Demand Draft", "Waiver", "Other"]).default("UPI"),
  amountReceivedPaise: z.coerce.number().int().min(0).default(0),
  discountPaise: z.coerce.number().int().min(0).default(0),
  waiverPaise: z.coerce.number().int().min(0).default(0),
  transactionRef: z.string().max(120).optional(),
  activateImmediately: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Supabase admin client unavailable." }, { status: 500 });
  }

  const parsed = createStudentSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 400 });
  }

  const d = parsed.data;
  const { data: program } = await admin
    .from("programs")
    .select("id, fee_paise, company_allocation_paise, institution_allocation_paise")
    .eq("id", d.programId)
    .single();

  if (!program) {
    return NextResponse.json({ error: "Program not found." }, { status: 404 });
  }

  // Send invite link — NEVER plaintext or shared passwords!
  const { data: inviteData, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(
    d.email.toLowerCase(),
    {
      redirectTo: `${getAppUrl()}/auth/reset-password`,
      data: { full_name: d.fullName },
    }
  );

  if (inviteErr || !inviteData.user) {
    return NextResponse.json({ error: inviteErr?.message || "Invite failed." }, { status: 400 });
  }

  const userId = inviteData.user.id;
  await admin.from("profiles").insert({
    id: userId,
    role_code: "student",
    full_name: d.fullName,
    email: d.email.toLowerCase(),
    phone: d.phone,
    department: d.department,
    semester: d.semester,
    account_status: "Invited",
  });

  if (d.collegeId) {
    await admin.from("college_memberships").insert({
      college_id: d.collegeId,
      profile_id: userId,
      role_code: "student",
      department: d.department,
      semester: d.semester,
    });
  }

  const finalPayable = Math.max(0, program.fee_paise - d.discountPaise - d.waiverPaise);
  const paymentStatus =
    d.waiverPaise >= program.fee_paise - d.discountPaise
      ? "Waived"
      : d.amountReceivedPaise >= finalPayable && finalPayable > 0
      ? "Paid"
      : d.amountReceivedPaise > 0
      ? "Partially Paid"
      : "Pending";

  const enrRef = `ENR-${new Date().getFullYear()}-${userId.slice(0, 8).toUpperCase()}`;
  const { data: enr } = await admin
    .from("enrollments")
    .insert({
      enrollment_ref: enrRef,
      student_id: userId,
      college_id: d.collegeId ?? null,
      program_id: d.programId,
      batch_id: d.batchId ?? null,
      mentor_id: d.mentorId ?? null,
      fee_paise: program.fee_paise,
      company_allocation_snapshot_paise: program.company_allocation_paise,
      institution_allocation_snapshot_paise: program.institution_allocation_paise,
      start_date: d.startDate ?? new Date().toISOString().slice(0, 10),
      end_date: d.endDate ?? null,
      status: "Onboarding",
      enrollment_status: "Pending Activation",
      payment_status: paymentStatus,
      academic_progress_status: "Not Started",
    })
    .select("id")
    .single();

  if (enr && (d.amountReceivedPaise > 0 || d.waiverPaise > 0)) {
    await admin.from("manual_payments").insert({
      payment_ref: `PAY-${Date.now()}`,
      student_id: userId,
      enrollment_id: enr.id,
      college_id: d.collegeId ?? null,
      program_id: d.programId,
      original_fee_paise: program.fee_paise,
      approved_discount_paise: d.discountPaise,
      waiver_amount_paise: d.waiverPaise,
      final_payable_paise: finalPayable,
      amount_received_paise: d.amountReceivedPaise,
      payment_method: d.paymentMethod,
      transaction_ref: d.transactionRef || null,
      verification_status: d.activateImmediately ? "Verified" : "Pending",
      verified_by: d.activateImmediately ? auth.actor.userId : null,
      verified_at: d.activateImmediately ? new Date().toISOString() : null,
      idempotency_key: `DIRECT-${enr.id}`,
    });
  }

  if (enr && d.activateImmediately && (paymentStatus === "Paid" || paymentStatus === "Waived")) {
    await admin.rpc("activate_enrollment_idempotent", {
      p_enrollment_id: enr.id,
      p_admin_id: auth.actor.userId,
      p_batch_id: d.batchId ?? null,
      p_mentor_id: d.mentorId ?? null,
    });
  }

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "ADMIN_STUDENT_INVITED",
    entity_type: "enrollment",
    entity_id: enrRef,
    details: { email: d.email, paymentStatus, activateImmediately: d.activateImmediately },
  });

  return NextResponse.json({ ok: true, userId, enrollmentRef: enrRef, paymentStatus });
}
