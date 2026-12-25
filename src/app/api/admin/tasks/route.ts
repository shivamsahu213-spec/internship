import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  taskKey: z.string().min(2).max(24),
  projectId: z.string().uuid(),
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  taskType: z.enum(["Feature", "Bug", "Test Case", "Research", "Documentation", "Design", "Marketing"]).default("Feature"),
  priority: z.enum(["Low", "Medium", "High", "Critical"]).default("Medium"),
  assigneeId: z.string().uuid().optional().nullable(),
  reviewerId: z.string().uuid().optional().nullable(),
  dueDate: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin
    .from("tasks")
    .select("*, projects(name)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tasks: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid task payload" }, { status: 400 });
  const d = parsed.data;

  const { data, error } = await admin
    .from("tasks")
    .insert({
      task_key: d.taskKey.trim().toUpperCase(),
      project_id: d.projectId,
      title: d.title,
      description: d.description ?? null,
      task_type: d.taskType,
      priority: d.priority,
      assignee_id: d.assigneeId ?? null,
      reviewer_id: d.reviewerId ?? auth.actor.userId,
      due_date: d.dueDate || null,
      status: "To Do",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, task: data });
}
