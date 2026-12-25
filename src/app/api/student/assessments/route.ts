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

  const { data: enr } = await admin
    .from("enrollments")
    .select("id, program_id, enrollment_status")
    .eq("student_id", auth.actor.userId)
    .order("enrolled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!enr || enr.enrollment_status !== "Active") {
    return NextResponse.json({ activated: false, assessments: [], attempts: [] });
  }

  // Determine the student's active/assigned published version modules so Draft v2
  // assessments (anchored to inactive modules or unpublished versions) never leak.
  const { data: currentVer } = await admin
    .from("program_versions")
    .select("id")
    .eq("program_id", enr.program_id)
    .eq("is_current", true)
    .maybeSingle();

  const allowedModuleIds = new Set<string>();
  if (currentVer) {
    const { data: activeMonths } = await admin
      .from("curriculum_months")
      .select("id, modules(id, is_active)")
      .eq("program_version_id", currentVer.id)
      .eq("is_active", true);
    for (const m of activeMonths ?? []) {
      for (const mod of (m.modules ?? []) as { id: string; is_active: boolean }[]) {
        if (mod.is_active) allowedModuleIds.add(mod.id);
      }
    }
  }

  // Strictly NEVER return correct_indices or assessment_answer_keys to student clients!
  const { data: rawAssessments } = await admin
    .from("assessments")
    .select("id, module_id, round_number, round_name, title, description, assessment_type, pass_score_pct, time_limit_minutes, max_attempts, is_practice, ai_disclosure_required, dataset_version, questions(id, prompt, question_type, options, points, order_index)")
    .eq("program_id", enr.program_id)
    .order("round_number");

  // Keep only unanchored current-version assessments (module_id null and not a v2 draft marker)
  // OR assessments explicitly linked to an active module in the student's current version.
  const assessments = (rawAssessments ?? []).filter((a) => {
    if (a.module_id) return allowedModuleIds.has(a.module_id);
    return !String(a.dataset_version ?? "").includes("-v2-");
  });

  const { data: attempts } = await admin
    .from("assessment_attempts")
    .select("id, assessment_id, score_pct, passed, status, submitted_at, feedback")
    .eq("enrollment_id", enr.id)
    .order("submitted_at", { ascending: false });

  return NextResponse.json({
    activated: true,
    assessments: assessments ?? [],
    attempts: attempts ?? [],
  });
}

const submitSchema = z.object({
  assessmentId: z.string().uuid(),
  answers: z.record(z.string(), z.number().int().min(0)),
  aiDisclosure: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["student"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = submitSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid submission" }, { status: 400 });

  const { data: enr } = await admin
    .from("enrollments")
    .select("id, program_id, enrollment_status")
    .eq("student_id", auth.actor.userId)
    .eq("enrollment_status", "Active")
    .limit(1)
    .maybeSingle();
  if (!enr) return NextResponse.json({ error: "Active enrollment required." }, { status: 403 });

  const { data: asmt } = await admin
    .from("assessments")
    .select("id, program_id, module_id, dataset_version, pass_score_pct, max_attempts, questions(id, points)")
    .eq("id", parsed.data.assessmentId)
    .single();
  if (!asmt || asmt.program_id !== enr.program_id) {
    return NextResponse.json({ error: "Assessment not found for your program." }, { status: 404 });
  }
  if (!asmt.module_id && String(asmt.dataset_version ?? "").includes("-v2-")) {
    return NextResponse.json({ error: "Draft assessment version is not open for submission." }, { status: 403 });
  }
  if (asmt.module_id) {
    const { data: mod } = await admin
      .from("modules")
      .select("id, is_active, curriculum_months(is_active, program_versions(is_current))")
      .eq("id", asmt.module_id)
      .maybeSingle();
    const cm = mod?.curriculum_months as { is_active?: boolean; program_versions?: { is_current?: boolean } } | null;
    if (!mod?.is_active || !cm?.is_active || !cm?.program_versions?.is_current) {
      return NextResponse.json({ error: "Assessment belongs to an unpublished curriculum version." }, { status: 403 });
    }
  }

  const qList = (asmt.questions ?? []) as { id: string; points: number }[];
  const qIds = qList.map((q) => q.id);

  // Server-only key lookup (never exposed to client!)
  const { data: keys } = await admin
    .from("assessment_answer_keys")
    .select("question_id, correct_indices")
    .in("question_id", qIds);
  const keyMap = new Map((keys ?? []).map((k) => [k.question_id, (k.correct_indices ?? []) as number[]]));

  let earned = 0;
  const total = qList.reduce((a, q) => a + (q.points ?? 0), 0) || 1;
  for (const q of qList) {
    const chosen = parsed.data.answers[q.id];
    const correct = keyMap.get(q.id) ?? [];
    if (chosen !== undefined && correct.includes(chosen)) {
      earned += q.points ?? 0;
    }
  }
  const scorePct = Math.round((earned / total) * 100);
  const passed = scorePct >= Number(asmt.pass_score_pct ?? 60);

  const { data: attempt, error } = await admin
    .from("assessment_attempts")
    .insert({
      assessment_id: asmt.id,
      enrollment_id: enr.id,
      score_pct: scorePct,
      passed,
      status: "Graded",
      submitted_at: new Date().toISOString(),
      feedback: passed ? "Passed threshold. Progress updated." : "Below pass threshold. Review material and retake.",
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Update enrollment average score & progress
  const { data: allAttempts } = await admin
    .from("assessment_attempts")
    .select("score_pct")
    .eq("enrollment_id", enr.id)
    .not("score_pct", "is", null);

  const avg = allAttempts?.length
    ? Math.round(allAttempts.reduce((a, x) => a + Number(x.score_pct ?? 0), 0) / allAttempts.length)
    : scorePct;

  await admin
    .from("enrollments")
    .update({ avg_score_pct: avg, academic_progress_status: "In Progress" })
    .eq("id", enr.id);

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: "student",
    action: passed ? "ASSESSMENT_PASSED" : "ASSESSMENT_FAILED",
    entity_type: "assessment_attempt",
    entity_id: attempt.id,
    details: { assessmentId: asmt.id, scorePct, passed },
  });

  return NextResponse.json({ ok: true, scorePct, passed, attempt });
}
