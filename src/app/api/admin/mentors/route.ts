import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

const inviteSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(24).optional(),
  roleCode: z.enum(["mentor", "project_manager"]).default("mentor"),
});

export async function GET() {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin
    .from("profiles")
    .select("id, full_name, email, phone, role_code, account_status, created_at")
    .in("role_code", ["mentor", "project_manager"])
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mentors: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = inviteSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid mentor details" }, { status: 400 });

  const d = parsed.data;
  const { data: invited, error: invErr } = await admin.auth.admin.inviteUserByEmail(d.email.toLowerCase(), {
    redirectTo: `${getAppUrl()}/auth/reset-password`,
    data: { full_name: d.fullName },
  });
  if (invErr || !invited.user) {
    return NextResponse.json({ error: invErr?.message || "Invite failed" }, { status: 400 });
  }

  const { data: roleRow } = await admin.from("roles").select("id").eq("code", d.roleCode).maybeSingle();
  await admin.from("profiles").insert({
    id: invited.user.id,
    role_id: roleRow?.id ?? null,
    role_code: d.roleCode,
    full_name: d.fullName,
    email: d.email.toLowerCase(),
    phone: d.phone ?? null,
    account_status: "Invited",
  });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "MENTOR_INVITED",
    entity_type: "profile",
    entity_id: invited.user.id,
    details: { email: d.email, roleCode: d.roleCode },
  });

  return NextResponse.json({ ok: true, id: invited.user.id });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { id, accountStatus } = await req.json();
  if (!["Invited", "Active", "Suspended", "Disabled"].includes(accountStatus)) {
    return NextResponse.json({ error: "Invalid account status" }, { status: 400 });
  }
  const { error } = await admin.from("profiles").update({ account_status: accountStatus }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
