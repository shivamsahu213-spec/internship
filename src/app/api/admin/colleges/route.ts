import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";

const createCollegeSchema = z.object({
  name: z.string().min(3).max(200),
  shortName: z.string().min(2).max(20),
  code: z.string().min(3).max(24),
  universityAffiliation: z.string().max(160).optional(),
  address: z.string().max(300).optional(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  website: z.string().max(200).optional(),
  principalName: z.string().max(120).optional(),
  placementOfficerName: z.string().max(120).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().max(20).optional(),
  approvedAllocationPaise: z.coerce.number().int().min(0).default(100000),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { data, error } = await admin
    .from("colleges")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ colleges: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = createCollegeSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid college fields", details: parsed.error.flatten() }, { status: 400 });
  }

  const d = parsed.data;
  const code = d.code.trim().toUpperCase();
  const { data: college, error } = await admin
    .from("colleges")
    .insert({
      name: d.name,
      short_name: d.shortName.toUpperCase(),
      code,
      university_affiliation: d.universityAffiliation ?? null,
      address: d.address ?? null,
      city: d.city,
      state: d.state,
      website: d.website ?? null,
      principal_name: d.principalName ?? null,
      placement_officer_name: d.placementOfficerName ?? null,
      contact_email: d.contactEmail ?? null,
      contact_phone: d.contactPhone ?? null,
      approved_allocation_paise: d.approvedAllocationPaise,
      status: "Active",
      registration_link_active: true,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "COLLEGE_CREATED",
    entity_type: "college",
    entity_id: code,
    details: { name: d.name, city: d.city },
  });

  return NextResponse.json({ ok: true, college });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { collegeId, registrationLinkActive } = await req.json();
  const { data, error } = await admin
    .from("colleges")
    .update({ registration_link_active: Boolean(registrationLinkActive) })
    .eq("id", collegeId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, college: data });
}
