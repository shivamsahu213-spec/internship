import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkProgramReadiness } from "@/lib/program-readiness";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["Draft", "Under Review", "Coming Soon", "Enrollment Open", "Active", "Archived"]).optional(),
  fee_paise: z.coerce.number().int().min(0).optional(),
  company_allocation_paise: z.coerce.number().int().min(0).optional(),
  institution_allocation_paise: z.coerce.number().int().min(0).optional(),
  duration_months: z.coerce.number().int().min(1).max(24).optional(),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin.from("programs").select("*").is("deleted_at", null).order("category").order("title");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const enriched = await Promise.all(
    (data ?? []).map(async (p) => {
      const readiness = await checkProgramReadiness(admin, p.id);
      return { ...p, readiness };
    })
  );
  return NextResponse.json({ programs: enriched });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid program update" }, { status: 400 });
  const { id, ...patch } = parsed.data;

  // Enforce server-side readiness checks before opening paid enrollment or marking Active
  if (patch.status && ["Enrollment Open", "Active"].includes(patch.status)) {
    const readiness = await checkProgramReadiness(admin, id);
    if (!readiness.ready) {
      return NextResponse.json(
        {
          error: `Program is not ready for "${patch.status}". Complete readiness prerequisites first.`,
          blockers: readiness.blockers,
          checks: readiness.checks,
        },
        { status: 409 }
      );
    }
  }

  const { data, error } = await admin.from("programs").update(patch).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "PROGRAM_UPDATED",
    entity_type: "program",
    entity_id: data.slug,
    details: patch,
  });

  return NextResponse.json({ ok: true, program: data });
}
