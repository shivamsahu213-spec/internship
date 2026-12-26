import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, rateLimitExceededResponse } from "@/lib/rate-limit";

const inquirySchema = z.object({
  collegeName: z.string().min(2).max(200),
  contactName: z.string().min(2).max(120),
  designation: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(24).optional(),
  city: z.string().max(100).optional(),
  estimatedStudents: z.coerce.number().int().min(1).max(10000).optional(),
  preferredPrograms: z.string().max(300).optional(),
  message: z.string().max(1500).optional(),
});

export async function POST(req: NextRequest) {
  const rl = await checkRateLimit(req, { bucket: "public-inquiries", limit: 10, windowSeconds: 900 });
  if (!rl.allowed) {
    return rateLimitExceededResponse(rl, "Too many inquiries submitted recently. Please try again shortly.");
  }

  const parsed = inquirySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inquiry details." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 500 });
  }

  const d = parsed.data;
  // Store in partnership_inquiries if migration 005 applied; always audit-log safely
  const { error: inqErr } = await admin.from("partnership_inquiries").insert({
    college_name: d.collegeName,
    contact_name: d.contactName,
    designation: d.designation,
    email: d.email,
    phone: d.phone ?? null,
    city: d.city ?? null,
    estimated_students: d.estimatedStudents ?? null,
    preferred_programs: d.preferredPrograms ?? null,
    message: d.message ?? null,
  });

  await admin.from("audit_logs").insert({
    actor_role: "public",
    action: "PARTNERSHIP_INQUIRY_SUBMITTED",
    entity_type: "partnership_inquiry",
    entity_id: d.collegeName,
    details: { ...d, storedInDedicatedTable: !inqErr },
  });

  return NextResponse.json({
    ok: true,
    message: "Thank you. Your institutional inquiry has been recorded.",
  });
}
