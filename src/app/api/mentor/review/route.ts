import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const reviewSchema = z.object({
  taskId: z.string().uuid(),
  decision: z.enum(["Approved", "Revision Required", "Completed"]),
  score: z.coerce.number().min(0).max(100),
  feedback: z.string().min(5).max(1500),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["mentor", "project_manager", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid review fields" }, { status: 400 });
  const d = parsed.data;

  const { data: task } = await admin.from("tasks").select("id, task_key, assignee_id, reviewer_id").eq("id", d.taskId).single();
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  if (auth.actor.role !== "super_admin" && task.reviewer_id !== auth.actor.userId) {
    return NextResponse.json({ error: "Forbidden: not assigned as reviewer for this task." }, { status: 403 });
  }

  const { data: updated, error } = await admin
    .from("tasks")
    .update({ status: d.decision, review_score: d.score, review_feedback: d.feedback })
    .eq("id", d.taskId)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "MENTOR_TASK_REVIEWED",
    entity_type: "task",
    entity_id: task.task_key,
    details: { decision: d.decision, score: d.score },
  });

  return NextResponse.json({ ok: true, task: updated });
}
