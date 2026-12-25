import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ valid: false, error: "College code is required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ valid: false, error: "Database not configured." }, { status: 500 });
  }

  const { data: col } = await admin
    .from("colleges")
    .select("id, name, short_name, code, city, state, registration_link_active, status")
    .eq("code", code)
    .is("deleted_at", null)
    .maybeSingle();

  if (!col) {
    return NextResponse.json({ valid: false, error: "College code not found." }, { status: 404 });
  }

  if (col.registration_link_active === false) {
    return NextResponse.json({ valid: false, error: "Registration link is deactivated." }, { status: 403 });
  }

  return NextResponse.json({ valid: true, college: col });
}
