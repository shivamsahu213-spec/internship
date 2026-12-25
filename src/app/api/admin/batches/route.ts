import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  code: z.string().min(3).max(40),
  programId: z.string().uuid(),
  collegeId: z.string().uuid().optional().nullable(),
  mentorId: z.string().uuid().optional().nullable(),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  capacity: z.coerce.number().int().min(1).max(500).default(60),
});

export async function GET() {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin
    .from("batches")
    .select("*, programs(title, slug), colleges(name, code), profiles:mentor_id(full_name, email)")
    .order("start_date", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ batches: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid batch fields", details: parsed.error.flatten() }, { status: 400 });

  const d = parsed.data;
  const { data, error } = await admin
    .from("batches")
    .insert({
      code: d.code.trim().toUpperCase(),
      program_id: d.programId,
      college_id: d.collegeId ?? null,
      mentor_id: d.mentorId ?? null,
      start_date: d.startDate,
      end_date: d.endDate,
      capacity: d.capacity,
      current_month: 1,
      status: "Upcoming",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "BATCH_CREATED",
    entity_type: "batch",
    entity_id: data.code,
    details: d,
  });

  return NextResponse.json({ ok: true, batch: data });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { id, status, mentorId, currentMonth } = await req.json();
  const patch: Record<string, unknown> = {};
  if (status) patch.status = status;
  if (mentorId !== undefined) patch.mentor_id = mentorId || null;
  if (currentMonth !== undefined) patch.current_month = Number(currentMonth);

  const { data, error } = await admin.from("batches").update(patch).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, batch: data });
}
