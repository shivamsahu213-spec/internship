import { NextRequest, NextResponse } from "next/server";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { data, error } = await admin
    .from("enrollments")
    .select("*, profiles:student_id(full_name, email, department), programs(title), colleges(name, code), batches(code)")
    .is("deleted_at", null)
    .order("enrolled_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ enrollments: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { id, batchId, mentorId, enrollmentStatus } = await req.json();
  const patch: Record<string, unknown> = {};
  if (batchId !== undefined) patch.batch_id = batchId || null;
  if (mentorId !== undefined) patch.mentor_id = mentorId || null;
  if (enrollmentStatus && ["Pending Activation", "Active", "On Hold", "Completed", "Cancelled", "Withdrawn"].includes(enrollmentStatus)) {
    patch.enrollment_status = enrollmentStatus;
  }

  const { data, error } = await admin.from("enrollments").update(patch).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "ENROLLMENT_UPDATED",
    entity_type: "enrollment",
    entity_id: data.enrollment_ref,
    details: patch,
  });

  return NextResponse.json({ ok: true, enrollment: data });
}
