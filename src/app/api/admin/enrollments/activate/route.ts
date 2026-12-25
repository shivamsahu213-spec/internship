import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";

const schema = z.object({
  enrollmentId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  mentorId: z.string().uuid().optional().nullable(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid activation payload" }, { status: 400 });
  }

  const d = parsed.data;
  const { data, error } = await admin.rpc("activate_enrollment_idempotent", {
    p_enrollment_id: d.enrollmentId,
    p_admin_id: auth.actor.userId,
    p_batch_id: d.batchId ?? null,
    p_mentor_id: d.mentorId ?? null,
    p_start_date: d.startDate ?? null,
    p_end_date: d.endDate ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data?.ok) {
    return NextResponse.json({ error: data?.error ?? "Activation failed" }, { status: 400 });
  }

  return NextResponse.json(data);
}
