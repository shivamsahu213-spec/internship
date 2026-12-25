import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  default_fee_paise: z.coerce.number().int().min(0).optional(),
  company_allocation_paise: z.coerce.number().int().min(0).optional(),
  institution_allocation_paise: z.coerce.number().int().min(0).optional(),
  default_duration_months: z.coerce.number().int().min(1).max(24).optional(),
  min_attendance_for_certificate: z.coerce.number().min(0).max(100).optional(),
  min_avg_score_for_certificate: z.coerce.number().min(0).max(100).optional(),
  brand_name: z.string().min(2).max(100).optional(),
  tagline: z.string().max(120).optional(),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin.from("platform_settings").select("*").eq("id", "default").maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ settings: data });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid settings", details: parsed.error.flatten() }, { status: 400 });

  const { data, error } = await admin
    .from("platform_settings")
    .update({ ...parsed.data, updated_by: auth.actor.userId, updated_at: new Date().toISOString() })
    .eq("id", "default")
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "PLATFORM_SETTINGS_UPDATED",
    entity_type: "platform_settings",
    entity_id: "default",
    details: parsed.data,
  });

  return NextResponse.json({ ok: true, settings: data });
}
