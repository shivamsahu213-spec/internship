import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["student", "super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 500 });

  const uid = auth.actor.userId;

  const [{ data: application }, { data: enrollment }, { data: payments }, { data: lectures }, { data: announcements }, { data: certificates }] =
    await Promise.all([
      admin.from("student_applications").select("*").eq("student_id", uid).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      admin.from("enrollments").select("*, programs(title, slug, duration_months, fee_paise), batches(code, current_month, start_date, end_date), colleges(name, short_name, code)").eq("student_id", uid).order("enrolled_at", { ascending: false }).limit(1).maybeSingle(),
      admin.from("manual_payments").select("payment_ref, original_fee_paise, approved_discount_paise, waiver_amount_paise, final_payable_paise, amount_received_paise, outstanding_paise, payment_method, payment_date, verification_status").eq("student_id", uid).order("created_at", { ascending: false }),
      admin.from("lectures").select("id, title, description, speaker, speaker_org, scheduled_at, duration_minutes, status").order("scheduled_at", { ascending: true }).limit(10),
      admin.from("announcements").select("id, title, body, priority, created_at").in("audience", ["All", "Students"]).order("created_at", { ascending: false }).limit(10),
      admin.from("certificates").select("certificate_code, program_title, completion_date, status, is_demo").order("issued_at", { ascending: false }),
    ]);

  const isActivated = enrollment?.enrollment_status === "Active";

  // Strictly gate tasks/projects until enrollment is activated!
  let tasks: unknown[] = [];
  if (isActivated) {
    const { data: tRows } = await admin
      .from("tasks")
      .select("id, task_key, title, description, task_type, priority, status, due_date, review_score, review_feedback")
      .eq("assignee_id", uid)
      .is("deleted_at", null)
      .order("due_date", { ascending: true });
    tasks = tRows ?? [];
  }

  return NextResponse.json({
    profile: auth.actor,
    application,
    enrollment,
    isActivated,
    payments: payments ?? [],
    tasks,
    lectures: lectures ?? [],
    announcements: announcements ?? [],
    certificates: isActivated ? (certificates ?? []).filter((c) => Boolean(c.certificate_code)) : [],
  });
}
