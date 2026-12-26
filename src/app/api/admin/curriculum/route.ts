import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const REVIEW_STATUSES = [
  "Draft",
  "Under Review",
  "Changes Requested",
  "Approved",
  "Archived",
] as const;

const lessonSchema = z.object({
  moduleId: z.string().uuid(),
  title: z.string().min(3).max(200),
  lessonType: z.enum(["video", "article", "markdown", "pdf", "external"]).default("article"),
  durationMinutes: z.coerce.number().int().min(5).max(300).default(45),
  summary: z.string().max(400).optional(),
  content: z.string().min(10),
  resourceUrl: z.string().url().optional().or(z.literal("")),
});

const reviewTransitionSchema = z.object({
  versionId: z.string().uuid(),
  reviewStatus: z.enum(REVIEW_STATUSES),
  feedback: z.string().max(2000).optional(),
  entityType: z
    .enum(["program_version", "lesson", "assignment", "assessment", "question", "project"])
    .default("program_version"),
  entityId: z.string().max(120).optional(),
});

const publishSchema = z.object({
  versionId: z.string().uuid(),
  feedback: z.string().max(2000).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireRoles(["super_admin", "mentor", "project_manager"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const programId = req.nextUrl.searchParams.get("programId");
  const versionIdParam = req.nextUrl.searchParams.get("versionId");
  const { data: programs } = await admin.from("programs").select("id, title, slug, status").order("title");

  if (!programId) {
    return NextResponse.json({ programs: programs ?? [], versions: [], version: null, months: [], reviewLogs: [], counts: null });
  }

  // Query program_versions safely whether migration 008 columns exist yet or not
  const pvFull = await admin
    .from("program_versions")
    .select("id, version_number, changelog, is_current, published_at, review_status, reviewer_id, reviewed_at, approved_by, approved_at, review_feedback, created_at")
    .eq("program_id", programId)
    .order("version_number", { ascending: false });

  let migration008Ready = !pvFull.error;
  let versions: Record<string, unknown>[] = (pvFull.data ?? []) as Record<string, unknown>[];
  if (pvFull.error) {
    migration008Ready = false;
    const pvBasic = await admin
      .from("program_versions")
      .select("id, version_number, changelog, is_current, published_at, created_at")
      .eq("program_id", programId)
      .order("version_number", { ascending: false });
    versions = (pvBasic.data ?? []).map((v) => ({
      ...v,
      review_status: v.published_at && v.is_current ? "Published" : "Draft",
    }));
  }

  const ver =
    (versionIdParam ? versions.find((v) => v.id === versionIdParam) : null) ??
    versions.find((v) => v.is_current) ??
    versions[0] ??
    null;

  if (!ver) {
    return NextResponse.json({
      programs: programs ?? [],
      versions,
      version: null,
      months: [],
      reviewLogs: [],
      counts: null,
      migration008Ready,
    });
  }

  const verId = String(ver.id);
  const { data: months } = await admin
    .from("curriculum_months")
    .select("id, month_number, title, theme, outcomes, is_active, modules(id, order_index, title, description, estimated_hours, is_active, lessons(id, order_index, title, lesson_type, duration_minutes, summary, resource_url, is_active), assignments(id, title))")
    .eq("program_version_id", verId)
    .order("month_number");

  const { data: assessments } = await admin
    .from("assessments")
    .select("id, round_number, round_name, title, assessment_type")
    .eq("program_version_id", verId)
    .order("round_number");

  const { data: projects } = await admin
    .from("projects")
    .select("id, name, slug, is_template, status")
    .eq("program_version_id", verId);

  let questionCount = 0;
  if (assessments && assessments.length > 0) {
    const { count } = await admin
      .from("questions")
      .select("id", { count: "exact", head: true })
      .in("assessment_id", assessments.map((a) => a.id));
    questionCount = count ?? 0;
  }

  let reviewLogs: Record<string, unknown>[] = [];
  if (migration008Ready) {
    const { data: logs } = await admin
      .from("curriculum_review_logs")
      .select("id, entity_type, entity_id, from_status, to_status, reviewer_role, feedback, created_at")
      .eq("program_version_id", verId)
      .order("created_at", { ascending: false })
      .limit(30);
    reviewLogs = (logs ?? []) as Record<string, unknown>[];
  }

  const modList = (months ?? []).flatMap((m) => (m.modules ?? []) as { lessons?: unknown[]; assignments?: unknown[] }[]);
  const counts = {
    months: (months ?? []).length,
    modules: modList.length,
    lessons: modList.reduce((s, m) => s + (m.lessons?.length ?? 0), 0),
    assignments: modList.reduce((s, m) => s + (m.assignments?.length ?? 0), 0),
    assessments: (assessments ?? []).length,
    questions: questionCount,
    projects: (projects ?? []).length,
  };

  return NextResponse.json({
    programs: programs ?? [],
    versions,
    version: ver,
    months: months ?? [],
    assessments: assessments ?? [],
    projects: projects ?? [],
    reviewLogs,
    counts,
    migration008Ready,
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = lessonSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lesson fields" }, { status: 400 });
  const d = parsed.data;

  const { data: existing } = await admin.from("lessons").select("id").eq("module_id", d.moduleId);
  const { data, error } = await admin
    .from("lessons")
    .insert({
      module_id: d.moduleId,
      order_index: (existing?.length ?? 0) + 1,
      title: d.title,
      lesson_type: d.lessonType,
      duration_minutes: d.durationMinutes,
      summary: d.summary ?? d.content.slice(0, 140),
      content: d.content,
      resource_url: d.resourceUrl || null,
      is_active: false,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "LESSON_ADDED_DRAFT",
    entity_type: "lesson",
    entity_id: data.id,
    details: { moduleId: d.moduleId, title: d.title },
  });

  return NextResponse.json({ ok: true, lesson: data });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = reviewTransitionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review transition payload" }, { status: 400 });
  }
  const d = parsed.data;

  const { data: ver, error: verErr } = await admin
    .from("program_versions")
    .select("id, version_number, review_status, is_current")
    .eq("id", d.versionId)
    .maybeSingle();

  if (verErr) {
    return NextResponse.json(
      { error: "Apply supabase/migrations/008_academic_review_workflow.sql before recording review transitions." },
      { status: 409 }
    );
  }
  if (!ver) return NextResponse.json({ error: "Curriculum version not found" }, { status: 404 });

  if (d.reviewStatus === "Changes Requested" && (!d.feedback || d.feedback.trim().length < 5)) {
    return NextResponse.json(
      { error: "Provide clear feedback explaining requested changes." },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const updatePayload: Record<string, unknown> = {
    review_status: d.reviewStatus,
    reviewer_id: auth.actor.userId,
    reviewed_at: nowIso,
    review_feedback: d.feedback?.trim() || null,
  };
  if (d.reviewStatus === "Approved") {
    updatePayload.approved_by = auth.actor.userId;
    updatePayload.approved_at = nowIso;
  }

  const { data: updated, error: updErr } = await admin
    .from("program_versions")
    .update(updatePayload)
    .eq("id", d.versionId)
    .select("*")
    .single();
  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 });

  await admin.from("curriculum_review_logs").insert({
    program_version_id: d.versionId,
    entity_type: d.entityType,
    entity_id: d.entityId ?? d.versionId,
    from_status: ver.review_status,
    to_status: d.reviewStatus,
    reviewer_id: auth.actor.userId,
    reviewer_role: auth.actor.role,
    feedback: d.feedback?.trim() || null,
  });

  await admin.from("audit_logs").insert({
    actor_id: auth.actor.userId,
    actor_role: auth.actor.role,
    action: "CURRICULUM_REVIEW_UPDATED",
    entity_type: "program_version",
    entity_id: d.versionId,
    details: { from: ver.review_status, to: d.reviewStatus, feedback: d.feedback ?? null },
  });

  return NextResponse.json({ ok: true, version: updated });
}

export async function PUT(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = publishSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid publish payload" }, { status: 400 });
  }

  const { data, error } = await admin.rpc("publish_program_version", {
    p_version_id: parsed.data.versionId,
    p_admin_id: auth.actor.userId,
    p_feedback: parsed.data.feedback?.trim() || null,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message.includes("function") ? "Apply supabase/migrations/008_academic_review_workflow.sql before publishing." : error.message },
      { status: 409 }
    );
  }
  if (!data?.ok) {
    return NextResponse.json({ error: data?.error ?? "Publish failed" }, { status: 409 });
  }

  return NextResponse.json(data);
}
