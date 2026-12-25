import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const agreementSchema = z.object({
  collegeId: z.string().uuid(),
  agreementRef: z.string().min(3).max(80),
  validFrom: z.string(),
  validUntil: z.string(),
  institutionAllocationPaise: z.coerce.number().int().min(0).default(100000),
  companyAllocationPaise: z.coerce.number().int().min(0).default(500000),
  status: z.enum(["Draft", "MOU Signed", "Active", "Expired", "Suspended"]).default("Active"),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const [{ data: agreements }, { data: ledger }, { data: settlements }, { data: colleges }] = await Promise.all([
    admin.from("college_partnerships").select("*, colleges(name, code)").order("created_at", { ascending: false }),
    admin.from("partnership_ledger").select("*, colleges(name, code)").order("created_at", { ascending: false }),
    admin.from("institutional_settlements").select("*, colleges(name, code)").order("created_at", { ascending: false }),
    admin.from("colleges").select("id, name, code").is("deleted_at", null).order("name"),
  ]);

  return NextResponse.json({
    agreements: agreements ?? [],
    ledger: ledger ?? [],
    settlements: settlements ?? [],
    colleges: colleges ?? [],
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = agreementSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid agreement fields" }, { status: 400 });
  const d = parsed.data;

  const { data, error } = await admin
    .from("college_partnerships")
    .insert({
      college_id: d.collegeId,
      agreement_ref: d.agreementRef.trim().toUpperCase(),
      valid_from: d.validFrom,
      valid_until: d.validUntil,
      institution_allocation_paise: d.institutionAllocationPaise,
      company_allocation_paise: d.companyAllocationPaise,
      status: d.status,
      approved_by: auth.actor.userId,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, agreement: data });
}
