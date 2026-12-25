import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["mentor", "project_manager", "super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Database unavailable." }, { status: 500 });

  const batchQuery = admin.from("batches").select("id, code, status, current_month, start_date, end_date, programs(title), colleges(name)");
  const { data: batches } =
    auth.actor.role === "super_admin"
      ? await batchQuery.order("start_date", { ascending: false })
      : await batchQuery.eq("mentor_id", auth.actor.userId).order("start_date", { ascending: false });

  const batchIds = (batches ?? []).map((b) => b.id);
  const { data: students } = batchIds.length
    ? await admin.from("enrollments").select("id, enrollment_ref, enrollment_status, overall_progress_pct, attendance_pct, avg_score_pct, profiles(full_name, email, department), programs(title)").in("batch_id", batchIds)
    : { data: [] };

  const taskQuery = admin.from("tasks").select("id, task_key, title, task_type, priority, status, due_date, submission_url, submission_note, review_score, review_feedback").is("deleted_at", null);
  const { data: tasks } =
    auth.actor.role === "super_admin"
      ? await taskQuery.order("updated_at", { ascending: false }).limit(50)
      : await taskQuery.eq("reviewer_id", auth.actor.userId).order("updated_at", { ascending: false }).limit(50);

  return NextResponse.json({
    mentor: auth.actor,
    batches: batches ?? [],
    students: students ?? [],
    tasks: tasks ?? [],
    pendingReviewsCount: (tasks ?? []).filter((t) => ["Submitted", "Under Review"].includes(t.status)).length,
  });
}
