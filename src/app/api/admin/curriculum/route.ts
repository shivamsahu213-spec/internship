import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const lessonSchema = z.object({
  moduleId: z.string().uuid(),
  title: z.string().min(3).max(200),
  lessonType: z.enum(["video", "article", "markdown", "pdf", "external"]).default("article"),
  durationMinutes: z.coerce.number().int().min(5).max(300).default(45),
  summary: z.string().max(400).optional(),
  content: z.string().min(10),
  resourceUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET(req: NextRequest) {
  const auth = await requireRoles(["super_admin", "mentor"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const programId = req.nextUrl.searchParams.get("programId");
  const { data: programs } = await admin.from("programs").select("id, title, slug").order("title");

  if (!programId) {
    return NextResponse.json({ programs: programs ?? [], months: [] });
  }

  const { data: ver } = await admin
    .from("program_versions")
    .select("id, version_number")
    .eq("program_id", programId)
    .eq("is_current", true)
    .maybeSingle();

  if (!ver) return NextResponse.json({ programs: programs ?? [], version: null, months: [] });

  const { data: months } = await admin
    .from("curriculum_months")
    .select("id, month_number, title, theme, outcomes, modules(id, order_index, title, description, estimated_hours, lessons(id, order_index, title, lesson_type, duration_minutes, summary, resource_url))")
    .eq("program_version_id", ver.id)
    .order("month_number");

  return NextResponse.json({ programs: programs ?? [], version: ver, months: months ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = lessonSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lesson fields" }, { status: 400 });
  const d = parsed.data;

  const { data: existing } = await admin.from("lessons").select("id").eq("module_id", d.moduleId);
  const { data, error } = await admin
    .from("lessons")
    .insert({
      module_id: d.moduleId,
      order_index: (existing?.length ?? 0) + 1,
      title: d.title,
      lesson_type: d.lessonType,
      duration_minutes: d.durationMinutes,
      summary: d.summary ?? d.content.slice(0, 140),
      content: d.content,
      resource_url: d.resourceUrl || null,
      is_active: true,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true, lesson: data });
}
