import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 500 });
  }

  const { data: program, error } = await admin
    .from("programs")
    .select("*")
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!program) return NextResponse.json({ error: "Program not found." }, { status: 404 });

  // Fetch versioned curriculum months/modules/lessons if seeded
  const { data: version } = await admin
    .from("program_versions")
    .select("id, version_number")
    .eq("program_id", program.id)
    .eq("is_current", true)
    .maybeSingle();

  let months: unknown[] = [];
  if (version) {
    const { data: mRows } = await admin
      .from("curriculum_months")
      .select("id, month_number, title, theme, outcomes, modules(id, order_index, title, description, estimated_hours, lessons(id, order_index, title, lesson_type, duration_minutes, summary))")
      .eq("program_version_id", version.id)
      .eq("is_active", true)
      .order("month_number", { ascending: true });
    months = mRows ?? [];
  }

  return NextResponse.json({ program, months });
}
