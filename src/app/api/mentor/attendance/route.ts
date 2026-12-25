import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  lectureId: z.string().uuid().optional().nullable(),
  enrollmentId: z.string().uuid(),
  sessionDate: z.string(),
  status: z.enum(["Present", "Absent", "Excused"]),
  reason: z.string().max(300).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["mentor", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid attendance payload" }, { status: 400 });
  const d = parsed.data;

  const { data, error } = await admin
    .from("attendance")
    .insert({
      lecture_id: d.lectureId ?? null,
      enrollment_id: d.enrollmentId,
      session_date: d.sessionDate,
      status: d.status,
      marked_by: auth.actor.userId,
      correction_reason: d.reason ?? null,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // Recalculate attendance % from actual records
  const { data: all } = await admin.from("attendance").select("status").eq("enrollment_id", d.enrollmentId);
  if (all?.length) {
    const present = all.filter((x) => x.status === "Present" || x.status === "Excused").length;
    const pct = Math.round((present / all.length) * 100);
    await admin.from("enrollments").update({ attendance_pct: pct }).eq("id", d.enrollmentId);
  }

  return NextResponse.json({ ok: true, attendance: data });
}
