import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase database is not configured." },
      { status: 500 }
    );
  }

  const { data, error } = await admin
    .from("programs")
    .select(
      "id, slug, title, category, is_technical, short_description, description, eligibility, prerequisites, duration_months, difficulty, tech_stack, learning_objectives, skills_acquired, mentor_requirements, completion_criteria, fee_paise, company_allocation_paise, institution_allocation_paise, status"
    )
    .in("status", ["Coming Soon", "Enrollment Open", "Active"])
    .is("deleted_at", null)
    .order("category", { ascending: true })
    .order("title", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ programs: data ?? [] });
}
