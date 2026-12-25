import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["student", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { data: enr } = await admin
    .from("enrollments")
    .select("enrollment_status")
    .eq("student_id", auth.actor.userId)
    .order("enrolled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!enr || enr.enrollment_status !== "Active") {
    return NextResponse.json({ activated: false, tasks: [] });
  }

  const { data: tasks } = await admin
    .from("tasks")
    .select("id, task_key, title, description, task_type, priority, status, due_date, submission_url, submission_note, review_score, review_feedback, projects(name)")
    .eq("assignee_id", auth.actor.userId)
    .is("deleted_at", null)
    .order("due_date");

  return NextResponse.json({ activated: true, tasks: tasks ?? [] });
}

const submitSchema = z.object({
  taskId: z.string().uuid(),
  submissionUrl: z.string().url(),
  submissionNote: z.string().max(1500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["student"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = submitSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Valid submission URL is required." }, { status: 400 });

  const d = parsed.data;
  const { data: task } = await admin
    .from("tasks")
    .select("id, assignee_id, task_key")
    .eq("id", d.taskId)
    .single();
  if (!task || task.assignee_id !== auth.actor.userId) {
    return NextResponse.json({ error: "Forbidden: task not assigned to you." }, { status: 403 });
  }

  const { data: updated, error } = await admin
    .from("tasks")
    .update({
      status: "Submitted",
      submission_url: d.submissionUrl,
      submission_note: d.submissionNote ?? null,
      submitted_at: new Date().toISOString(),
    })
    .eq("id", d.taskId)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: "student",
    action: "TASK_SUBMITTED",
    entity_type: "task",
    entity_id: task.task_key,
    details: { submissionUrl: d.submissionUrl },
  });

  return NextResponse.json({ ok: true, task: updated });
}
