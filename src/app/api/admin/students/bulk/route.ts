import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { getAppUrl } from "@/lib/config";

const rowSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  mobile: z.string().optional().default(""),
  college_code: z.string().optional().default(""),
  degree: z.string().optional().default("B.Tech"),
  department: z.string().optional().default("CSE"),
  academic_year: z.string().optional().default("3rd Year"),
  semester: z.string().optional().default("Sem 6"),
  program_code: z.string().min(1),
  batch_code: z.string().optional().default(""),
  payment_amount: z.coerce.number().min(0).optional().default(0),
  payment_method: z.string().optional().default("UPI"),
  transaction_ref: z.string().optional().default(""),
  payment_date: z.string().optional().default(""),
  enrollment_start_date: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Supabase admin client unavailable." }, { status: 500 });
  }

  const body = await req.json();
  const rows: unknown[] = Array.isArray(body?.rows) ? body.rows : [];
  if (rows.length === 0 || rows.length > 250) {
    return NextResponse.json({ error: "Provide between 1 and 250 CSV rows." }, { status: 400 });
  }

  const results: { row: number; email: string; status: "imported" | "error"; reason?: string }[] = [];
  const seenEmails = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const parsed = rowSchema.safeParse(rows[i]);
    if (!parsed.success) {
      results.push({ row: i + 1, email: String((rows[i] as Record<string, unknown>)?.email ?? ""), status: "error", reason: "Invalid required fields" });
      continue;
    }

    const r = parsed.data;
    const email = r.email.toLowerCase();
    if (seenEmails.has(email)) {
      results.push({ row: i + 1, email, status: "error", reason: "Duplicate email within CSV" });
      continue;
    }
    seenEmails.add(email);

    const { data: existingProfile } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (existingProfile) {
      results.push({ row: i + 1, email, status: "error", reason: "Student email already exists" });
      continue;
    }

    let collegeId: string | null = null;
    if (r.college_code.trim()) {
      const { data: col } = await admin.from("colleges").select("id").eq("code", r.college_code.trim().toUpperCase()).maybeSingle();
      if (!col) {
        results.push({ row: i + 1, email, status: "error", reason: `Invalid college code: ${r.college_code}` });
        continue;
      }
      collegeId = col.id;
    }

    const { data: prog } = await admin
      .from("programs")
      .select("id, fee_paise, company_allocation_paise, institution_allocation_paise")
      .or(`slug.eq.${r.program_code},id.eq.${r.program_code}`)
      .maybeSingle();

    if (!prog) {
      results.push({ row: i + 1, email, status: "error", reason: `Invalid program code: ${r.program_code}` });
      continue;
    }

    const { data: invited, error: invErr } = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: `${getAppUrl()}/auth/reset-password`,
      data: { full_name: r.name },
    });

    if (invErr || !invited.user) {
      results.push({ row: i + 1, email, status: "error", reason: invErr?.message || "Invite failed" });
      continue;
    }

    const uid = invited.user.id;
    await admin.from("profiles").insert({
      id: uid,
      role_code: "student",
      full_name: r.name,
      email,
      phone: r.mobile,
      degree: r.degree,
      department: r.department,
      academic_year: r.academic_year,
      semester: r.semester,
      account_status: "Invited",
    });

    if (collegeId) {
      await admin.from("college_memberships").insert({
        college_id: collegeId,
        profile_id: uid,
        role_code: "student",
        department: r.department,
        semester: r.semester,
      });
    }

    // ALWAYS import as Pending Activation & Pending payment — requires explicit admin verification!
    const { data: enr } = await admin
      .from("enrollments")
      .insert({
        enrollment_ref: `ENR-CSV-${uid.slice(0, 8).toUpperCase()}`,
        student_id: uid,
        college_id: collegeId,
        program_id: prog.id,
        fee_paise: prog.fee_paise,
        company_allocation_snapshot_paise: prog.company_allocation_paise,
        institution_allocation_snapshot_paise: prog.institution_allocation_paise,
        start_date: r.enrollment_start_date || new Date().toISOString().slice(0, 10),
        status: "Onboarding",
        enrollment_status: "Pending Activation",
        payment_status: "Pending",
        academic_progress_status: "Not Started",
      })
      .select("id")
      .maybeSingle();

    if (enr && r.payment_amount > 0) {
      const amountPaise = Math.round(r.payment_amount * 100);
      await admin.from("manual_payments").insert({
        payment_ref: `PAY-CSV-${Date.now()}-${i}`,
        student_id: uid,
        enrollment_id: enr.id,
        college_id: collegeId,
        program_id: prog.id,
        original_fee_paise: prog.fee_paise,
        final_payable_paise: prog.fee_paise,
        amount_received_paise: amountPaise,
        payment_method: ["UPI", "Bank Transfer", "Cash", "Cheque", "Demand Draft", "Waiver", "Other"].includes(r.payment_method) ? r.payment_method : "Other",
        transaction_ref: r.transaction_ref || null,
        payment_date: r.payment_date || new Date().toISOString().slice(0, 10),
        verification_status: "Pending",
        idempotency_key: `CSV-${enr.id}`,
      });
    }

    results.push({ row: i + 1, email, status: "imported" });
  }

  const importedCount = results.filter((r) => r.status === "imported").length;
  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "BULK_CSV_IMPORT",
    entity_type: "enrollments",
    entity_id: `BATCH-${Date.now()}`,
    details: { total: rows.length, imported: importedCount, failed: rows.length - importedCount },
  });

  return NextResponse.json({ ok: true, importedCount, errorCount: rows.length - importedCount, results });
}
