import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const createQuestionSchema = z.object({
  assessmentId: z.string().uuid(),
  prompt: z.string().min(10),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctIndex: z.coerce.number().int().min(0).max(5),
  points: z.coerce.number().int().min(1).max(100).default(20),
  explanation: z.string().min(5),
});

export async function GET() {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const { data, error } = await admin
    .from("assessments")
    .select("*, programs(title, slug), questions(id, prompt, options, points, order_index)")
    .order("round_number");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ assessments: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = createQuestionSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid question fields" }, { status: 400 });
  const d = parsed.data;

  const { data: qRow, error: qErr } = await admin
    .from("questions")
    .insert({
      assessment_id: d.assessmentId,
      prompt: d.prompt,
      question_type: "mcq",
      options: d.options,
      correct_indices: [], // Never stored in public question rows!
      explanation: d.explanation,
      points: d.points,
    })
    .select("id")
    .single();
  if (qErr || !qRow) return NextResponse.json({ error: qErr?.message || "Failed" }, { status: 400 });

  await admin.from("assessment_answer_keys").insert({
    question_id: qRow.id,
    correct_indices: [d.correctIndex],
    model_answer: d.explanation,
  });

  return NextResponse.json({ ok: true, questionId: qRow.id });
}
