import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const rl = await checkRateLimit(req, { bucket: "verify-cert", limit: 30, windowSeconds: 300 });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl, "Too many verification lookups. Please wait a few minutes.");
  }

  const code = req.nextUrl.searchParams.get("code")?.trim();
  if (!code) {
    return NextResponse.json({ error: "Certificate code is required." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database not configured." }, { status: 500 });
  }

  const { data: cert, error } = await admin
    .from("certificates")
    .select("certificate_code, student_name, college_name, program_title, duration_text, completion_date, signatory_name, signatory_title, skills_covered, status, is_demo, issued_at")
    .ilike("certificate_code", code)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!cert) return NextResponse.json({ found: false, certificate: null }, { status: 404 });

  return NextResponse.json({ found: true, certificate: cert });
}
