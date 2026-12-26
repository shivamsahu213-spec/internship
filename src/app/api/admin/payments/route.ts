import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";

const recordPaymentSchema = z.object({
  studentId: z.string().uuid(),
  enrollmentId: z.string().uuid(),
  collegeId: z.string().uuid().optional().nullable(),
  programId: z.string().uuid().optional().nullable(),
  originalFeePaise: z.coerce.number().int().min(0),
  discountPaise: z.coerce.number().int().min(0).default(0),
  waiverPaise: z.coerce.number().int().min(0).default(0),
  amountReceivedPaise: z.coerce.number().int().min(0),
  paymentMethod: z.enum(["UPI", "Bank Transfer", "Cash", "Cheque", "Demand Draft", "Waiver", "Other"]),
  transactionRef: z.string().max(120).optional(),
  paymentDate: z.string(),
  adminNotes: z.string().max(500).optional(),
});

const verifySchema = z.object({
  paymentId: z.string().uuid(),
  verificationStatus: z.enum(["Verified", "Rejected", "Refunded", "Partially Refunded"]),
  refundedAmountPaise: z.coerce.number().int().min(0).optional(),
  adminNotes: z.string().max(500).optional(),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { data, error } = await admin
    .from("manual_payments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ payments: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = recordPaymentSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payment fields", details: parsed.error.flatten() }, { status: 400 });
  }

  const d = parsed.data;
  const finalPayable = Math.max(0, d.originalFeePaise - d.discountPaise - d.waiverPaise);

  const { data: inserted, error } = await admin
    .from("manual_payments")
    .insert({
      payment_ref: `PAY-${Date.now()}`,
      student_id: d.studentId,
      enrollment_id: d.enrollmentId,
      college_id: d.collegeId ?? null,
      program_id: d.programId ?? null,
      original_fee_paise: d.originalFeePaise,
      approved_discount_paise: d.discountPaise,
      waiver_amount_paise: d.waiverPaise,
      final_payable_paise: finalPayable,
      amount_received_paise: d.amountReceivedPaise,
      payment_method: d.paymentMethod,
      transaction_ref: d.transactionRef?.trim() || null,
      payment_date: d.paymentDate,
      verification_status: "Pending",
      admin_notes: d.adminNotes ?? null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "Duplicate transaction reference/UTR detected." : error.message },
      { status: 409 }
    );
  }

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "MANUAL_PAYMENT_RECORDED",
    entity_type: "manual_payment",
    entity_id: inserted.payment_ref,
    details: { method: d.paymentMethod, amountPaise: d.amountReceivedPaise, utr: d.transactionRef },
  });

  return NextResponse.json({ ok: true, payment: inserted });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = verifySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification request" }, { status: 400 });
  }

  const { paymentId, verificationStatus, refundedAmountPaise, adminNotes } = parsed.data;
  // Fetch current payment state to prevent duplicate verification & invalid refund amounts
  const { data: existingPay } = await admin
    .from("manual_payments")
    .select("id, payment_ref, verification_status, amount_received_paise")
    .eq("id", paymentId)
    .maybeSingle();

  if (!existingPay) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }
  if (existingPay.verification_status === "Verified" && verificationStatus === "Verified") {
    return NextResponse.json(
      { error: "This payment has already been verified." },
      { status: 409 }
    );
  }
  if (
    refundedAmountPaise !== undefined &&
    refundedAmountPaise > Number(existingPay.amount_received_paise ?? 0)
  ) {
    return NextResponse.json(
      { error: "Refund amount cannot exceed received payment amount." },
      { status: 400 }
    );
  }

  const { data: updated, error } = await admin
    .from("manual_payments")
    .update({
      verification_status: verificationStatus,
      refunded_amount_paise: refundedAmountPaise ?? undefined,
      verified_by: auth.actor.userId,
      verified_at: new Date().toISOString(),
      admin_notes: adminNotes ?? undefined,
    })
    .eq("id", paymentId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message || "Payment not found" }, { status: 404 });
  }

  // Sync enrollment payment_status strictly from verified records
  if (updated.enrollment_id) {
    const newPaymentStatus =
      verificationStatus === "Refunded"
        ? "Refunded"
        : verificationStatus === "Partially Refunded"
        ? "Partially Refunded"
        : verificationStatus === "Verified"
        ? updated.waiver_amount_paise >= updated.original_fee_paise - updated.approved_discount_paise
          ? "Waived"
          : updated.amount_received_paise >= updated.final_payable_paise
          ? "Paid"
          : "Partially Paid"
        : "Pending";

    await admin
      .from("enrollments")
      .update({ payment_status: newPaymentStatus })
      .eq("id", updated.enrollment_id);
  }

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: `PAYMENT_${verificationStatus.toUpperCase().replace(/\s+/g, "_")}`,
    entity_type: "manual_payment",
    entity_id: updated.payment_ref,
    details: { notes: adminNotes, refundedAmountPaise },
  });

  return NextResponse.json({ ok: true, payment: updated });
}
