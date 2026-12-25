import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireRoles(["college_principal", "college_coordinator", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const collegeId = auth.actor.collegeIds[0];

  const q = admin.from("announcements").select("*").order("created_at", { ascending: false });
  const { data } =
    auth.actor.role === "super_admin"
      ? await q
      : await q.or(`audience.eq.All,audience.eq.Colleges${collegeId ? `,college_id.eq.${collegeId}` : ""}`);

  return NextResponse.json({ announcements: data ?? [] });
}

const schema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(5).max(1500),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["college_principal", "college_coordinator", "super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid notice" }, { status: 400 });

  const { data, error } = await admin
    .from("announcements")
    .insert({
      title: parsed.data.title,
      body: parsed.data.body,
      audience: "Colleges",
      college_id: auth.actor.collegeIds[0] ?? null,
      author_id: auth.actor.userId,
      priority: "Normal",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, announcement: data });
}
