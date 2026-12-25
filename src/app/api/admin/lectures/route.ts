import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  speaker: z.string().min(2).max(120),
  speakerOrg: z.string().max(160).optional(),
  scheduledAt: z.string().min(8),
  durationMinutes: z.coerce.number().int().min(15).max(300).default(60),
  meetingUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin.from("lectures").select("*").order("scheduled_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ lectures: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin", "mentor"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lecture fields" }, { status: 400 });
  const d = parsed.data;

  const { data, error } = await admin
    .from("lectures")
    .insert({
      title: d.title,
      description: d.description ?? null,
      speaker: d.speaker,
      speaker_org: d.speakerOrg ?? null,
      scheduled_at: new Date(d.scheduledAt).toISOString(),
      duration_minutes: d.durationMinutes,
      meeting_url: d.meetingUrl || null,
      status: "Scheduled",
      created_by: auth.actor.userId,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, lecture: data });
}
