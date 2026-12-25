import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["college_principal", "college_coordinator", "super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 500 });

  const collegeId = auth.actor.collegeIds[0];
  if (!collegeId && auth.actor.role !== "super_admin") {
    return NextResponse.json({ college: null, enrollments: [], batches: [], ledger: [], counts: { registered: 0, active: 0, pending: 0, completed: 0, avgScore: 0, avgAttendance: 0 } });
  }

  const targetCollegeId = collegeId;
  if (!targetCollegeId) {
    const { data: firstCol } = await admin.from("colleges").select("id").is("deleted_at", null).limit(1).maybeSingle();
    if (!firstCol) {
      return NextResponse.json({ college: null, enrollments: [], batches: [], ledger: [], counts: { registered: 0, active: 0, pending: 0, completed: 0, avgScore: 0, avgAttendance: 0 } });
    }
    return fetchForCollege(admin, firstCol.id);
  }

  return fetchForCollege(admin, targetCollegeId);
}

async function fetchForCollege(admin: NonNullable<ReturnType<typeof createSupabaseAdminClient>>, collegeId: string) {
  const [{ data: college }, { data: enrollments }, { data: batches }, { data: ledger }] = await Promise.all([
    admin.from("colleges").select("*").eq("id", collegeId).maybeSingle(),
    admin.from("enrollments").select("id, enrollment_ref, enrollment_status, payment_status, overall_progress_pct, attendance_pct, avg_score_pct, enrolled_at, profiles(full_name, email, department, semester), programs(title), batches(code)").eq("college_id", collegeId).is("deleted_at", null).order("enrolled_at", { ascending: false }),
    admin.from("batches").select("id, code, start_date, end_date, current_month, status, capacity, programs(title)").eq("college_id", collegeId).order("start_date", { ascending: false }),
    admin.from("partnership_ledger").select("id, transaction_ref, program_fee_paise, amount_received_paise, institution_allocation_paise, eligibility_status, settlement_status, created_at").eq("college_id", collegeId).order("created_at", { ascending: false }),
  ]);

  const list = enrollments ?? [];
  const avgScore = list.length ? Math.round(list.reduce((a, e) => a + Number(e.avg_score_pct ?? 0), 0) / list.length) : 0;
  const avgAttendance = list.length ? Math.round(list.reduce((a, e) => a + Number(e.attendance_pct ?? 0), 0) / list.length) : 0;

  return NextResponse.json({
    college,
    enrollments: list,
    batches: batches ?? [],
    ledger: ledger ?? [],
    counts: {
      registered: list.length,
      active: list.filter((e) => e.enrollment_status === "Active").length,
      pending: list.filter((e) => e.enrollment_status === "Pending Activation").length,
      completed: list.filter((e) => e.enrollment_status === "Completed").length,
      avgScore,
      avgAttendance,
    },
  });
}
