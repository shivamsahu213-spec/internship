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

  // Enforce email verification before serving restricted academic content
  if (auth.actor.role === "student") {
    const { data: authUser } = await admin.auth.admin.getUserById(auth.actor.userId);
    if (!authUser?.user?.email_confirmed_at) {
      return NextResponse.json({
        activated: false,
        lockReason: "Please verify your email address before accessing academic lessons.",
        months: [],
      }, { status: 403 });
    }
  }

  const { data: enr } = await admin
    .from("enrollments")
    .select("id, program_id, program_version_id, enrollment_status, payment_status, attendance_pct, avg_score_pct, overall_progress_pct, programs(title, slug)")
    .eq("student_id", auth.actor.userId)
    .order("enrolled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!enr || enr.enrollment_status !== "Active") {
    return NextResponse.json({
      activated: false,
      lockReason: "Your learning workspace will unlock after enrollment activation and offline payment verification.",
      months: [],
    });
  }

  // Permanently pin students to their enrollment's assigned program_version_id
  // instead of silently migrating them when a newer version is published.
  let versionId = enr.program_version_id as string | null;
  if (!versionId) {
    const { data: ver } = await admin
      .from("program_versions")
      .select("id")
      .eq("program_id", enr.program_id)
      .eq("is_current", true)
      .not("published_at", "is", null)
      .maybeSingle();
    versionId = ver?.id ?? null;
  }

  if (!versionId) return NextResponse.json({ activated: true, enrollment: enr, months: [] });

  const { data: months } = await admin
    .from("curriculum_months")
    .select("id, month_number, title, theme, outcomes, modules(id, order_index, title, description, estimated_hours, lessons(id, order_index, title, lesson_type, duration_minutes, summary, content, resource_url))")
    .eq("program_version_id", versionId)
    .eq("is_active", true)
    .order("month_number");

  const { data: progressRows } = await admin
    .from("lesson_progress")
    .select("lesson_id, status, personal_note, is_bookmarked")
    .eq("enrollment_id", enr.id);

  const completedSet = new Set((progressRows ?? []).filter((p) => p.status === "Completed").map((p) => p.lesson_id));
  const noteMap = Object.fromEntries((progressRows ?? []).map((p) => [p.lesson_id, p.personal_note ?? ""]));

  const { data: prereqs } = await admin.from("prerequisites").select("*");
  const prereqByMod = new Map((prereqs ?? []).map((p) => [p.module_id, p]));

  const moduleCompleted = new Map<string, boolean>();
  for (const m of months ?? []) {
    for (const mod of (m.modules ?? []) as { id: string; lessons?: { id: string }[] }[]) {
      const lessons = mod.lessons ?? [];
      moduleCompleted.set(mod.id, lessons.length > 0 && lessons.every((l) => completedSet.has(l.id)));
    }
  }

  const enriched = (months ?? []).map((m) => ({
    ...m,
    modules: ((m.modules ?? []) as { id: string; order_index: number; title: string; description: string; estimated_hours: number; lessons: { id: string; title: string; summary: string; content: string; resource_url: string | null; duration_minutes: number }[] }[]).map((mod) => {
      const pr = prereqByMod.get(mod.id);
      let locked = false;
      let lockReason = "";
      if (pr?.previous_module_id && !moduleCompleted.get(pr.previous_module_id)) {
        locked = true;
        lockReason = "Complete all lessons in the previous module to unlock this stage.";
      } else if (pr?.min_attendance_pct && Number(enr.attendance_pct ?? 0) < Number(pr.min_attendance_pct)) {
        locked = true;
        lockReason = `Requires at least ${pr.min_attendance_pct}% attendance (current: ${enr.attendance_pct ?? 0}%).`;
      }
      return {
        ...mod,
        locked,
        lockReason,
        completed: moduleCompleted.get(mod.id) ?? false,
        lessons: locked
          ? mod.lessons.map((l) => ({ id: l.id, title: l.title, duration_minutes: l.duration_minutes, summary: "Locked until prerequisites are met.", content: "", resource_url: null, completed: false, note: "" }))
          : mod.lessons.map((l) => ({ ...l, completed: completedSet.has(l.id), note: noteMap[l.id] ?? "" })),
      };
    }),
  }));

  return NextResponse.json({ activated: true, enrollment: enr, months: enriched });
}

const toggleSchema = z.object({
  lessonId: z.string().uuid(),
  completed: z.boolean().optional(),
  personalNote: z.string().max(4000).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["student"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = toggleSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const { data: enr } = await admin
    .from("enrollments")
    .select("id, program_id, enrollment_status")
    .eq("student_id", auth.actor.userId)
    .eq("enrollment_status", "Active")
    .limit(1)
    .maybeSingle();

  if (!enr) return NextResponse.json({ error: "Active enrollment required." }, { status: 403 });

  // Verify the lesson belongs to the student's active program & current published version
  const { data: lessonRow } = await admin
    .from("lessons")
    .select("id, is_active, modules(is_active, curriculum_months(is_active, program_versions(program_id, is_current)))")
    .eq("id", parsed.data.lessonId)
    .maybeSingle();

  const modInfo = lessonRow?.modules as {
    is_active?: boolean;
    curriculum_months?: { is_active?: boolean; program_versions?: { program_id?: string; is_current?: boolean } };
  } | null;
  const pv = modInfo?.curriculum_months?.program_versions;
  if (
    !lessonRow?.is_active ||
    !modInfo?.is_active ||
    !modInfo?.curriculum_months?.is_active ||
    !pv?.is_current ||
    pv?.program_id !== enr.program_id
  ) {
    return NextResponse.json({ error: "Lesson is not part of your active published curriculum." }, { status: 403 });
  }

  const d = parsed.data;
  const { error } = await admin.from("lesson_progress").upsert(
    {
      enrollment_id: enr.id,
      lesson_id: d.lessonId,
      status: d.completed === false ? "In Progress" : "Completed",
      personal_note: d.personalNote,
      completed_at: d.completed === false ? null : new Date().toISOString(),
    },
    { onConflict: "enrollment_id,lesson_id" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
