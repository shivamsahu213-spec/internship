import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["student", "college_principal", "college_coordinator", "mentor", "project_manager", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data } = await admin
    .from("profiles")
    .select("full_name, email, phone, bio, github_url, linkedin_url, portfolio_url, degree, department, semester, account_status")
    .eq("id", auth.actor.userId)
    .single();
  return NextResponse.json({ profile: data });
}

const patchSchema = z.object({
  phone: z.string().max(24).optional(),
  bio: z.string().max(800).optional(),
  github_url: z.string().max(250).optional(),
  linkedin_url: z.string().max(250).optional(),
  portfolio_url: z.string().max(250).optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["student", "college_principal", "college_coordinator", "mentor", "project_manager", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid profile fields" }, { status: 400 });

  // Safe explicit field allowlist — role_code & account_status can NEVER be modified here!
  const { data, error } = await admin
    .from("profiles")
    .update(parsed.data)
    .eq("id", auth.actor.userId)
    .select("full_name, phone, bio, github_url, linkedin_url, portfolio_url")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, profile: data });
}
