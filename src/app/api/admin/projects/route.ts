import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  slug: z.string().min(2).max(80),
  name: z.string().min(3).max(160),
  category: z.string().min(2).max(80),
  description: z.string().min(10),
  techStack: z.string().optional(),
  isTemplate: z.boolean().default(true),
  status: z.enum(["Upcoming", "Active", "Completed", "Archived"]).default("Upcoming"),
});

export async function GET() {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const { data, error } = await admin.from("projects").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  const d = parsed.data;

  const { data, error } = await admin
    .from("projects")
    .insert({
      slug: d.slug.trim().toLowerCase(),
      name: d.name,
      category: d.category,
      description: d.description,
      tech_stack: d.techStack ? d.techStack.split(",").map((s) => s.trim()).filter(Boolean) : [],
      is_template: d.isTemplate,
      status: d.status,
      sandbox_notice: "Approved sandbox environment using synthetic datasets only.",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, project: data });
}
