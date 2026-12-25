import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["student", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const q = admin.from("support_tickets").select("*").order("created_at", { ascending: false });
  const { data } = auth.actor.role === "super_admin" ? await q : await q.eq("profile_id", auth.actor.userId);
  return NextResponse.json({ tickets: data ?? [] });
}

const createSchema = z.object({
  subject: z.string().min(4).max(160),
  category: z.enum(["Technical", "Curriculum", "Attendance", "Certificate", "General"]).default("General"),
  message: z.string().min(10).max(2000),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["student"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid support request" }, { status: 400 });

  const { data, error } = await admin
    .from("support_tickets")
    .insert({
      profile_id: auth.actor.userId,
      college_id: auth.actor.collegeIds[0] ?? null,
      ...parsed.data,
      status: "Open",
      priority: "Medium",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, ticket: data });
}
