import { NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  let enrollment = null;
  let application = null;

  if (admin && actor.role === "student") {
    const { data: enr } = await admin
      .from("enrollments")
      .select("id, enrollment_ref, enrollment_status, payment_status, academic_progress_status, fee_paise, program_id, batch_id, mentor_id, start_date, end_date")
      .eq("student_id", actor.userId)
      .order("enrolled_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    enrollment = enr;

    const { data: app } = await admin
      .from("student_applications")
      .select("id, application_ref, application_status, preferred_domain, college_code_entered, created_at")
      .eq("student_id", actor.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    application = app;
  }

  return NextResponse.json({
    authenticated: true,
    actor,
    enrollment,
    application,
  });
}
