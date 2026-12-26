import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireRoles } from "@/lib/supabase/auth-helpers";
import { checkProgramReadiness } from "@/lib/program-readiness";

const schema = z.object({
  enrollmentId: z.string().uuid(),
  batchId: z.string().uuid().optional().nullable(),
  mentorId: z.string().uuid().optional().nullable(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireRoles(["super_admin"]);
  if (!auth.ok) return auth.response;

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "DB unavailable" }, { status: 500 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid activation payload" }, { status: 400 });
  }

  const d = parsed.data;

  // Fetch enrollment context to enforce independent readiness, email verification,
  // and remaining batch capacity safeguards before activation.
  const { data: enr } = await admin
    .from("enrollments")
    .select("id, student_id, program_id, batch_id, program_version_id, payment_status, enrollment_status")
    .eq("id", d.enrollmentId)
    .maybeSingle();

  if (!enr) {
    return NextResponse.json({ error: "Enrollment not found." }, { status: 404 });
  }

  // Require verified student email
  const { data: authUser } = await admin.auth.admin.getUserById(enr.student_id);
  if (!authUser?.user?.email_confirmed_at) {
    return NextResponse.json(
      { error: "Student email must be verified before activating enrollment." },
      { status: 409 }
    );
  }

  // Enforce program readiness (even if programs.status was manually set to Active)
  const readiness = await checkProgramReadiness(admin, enr.program_id);
  if (!readiness.ready) {
    return NextResponse.json(
      {
        error: "Program is not ready for paid enrollment activation.",
        blockers: readiness.blockers,
        checks: readiness.checks,
      },
      { status: 409 }
    );
  }

  // Enforce actual remaining batch capacity when assigning/activating a batch
  const targetBatchId = d.batchId ?? enr.batch_id;
  if (targetBatchId) {
    const { data: batch } = await admin
      .from("batches")
      .select("id, program_id, capacity, mentor_id, status")
      .eq("id", targetBatchId)
      .maybeSingle();
    if (!batch || batch.program_id !== enr.program_id) {
      return NextResponse.json({ error: "Selected batch does not belong to this program." }, { status: 400 });
    }
    const { count: activeCount } = await admin
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("batch_id", targetBatchId)
      .eq("enrollment_status", "Active")
      .neq("id", enr.id);
    if (Number(activeCount ?? 0) >= Number(batch.capacity ?? 0)) {
      return NextResponse.json(
        { error: `Batch is at maximum capacity (${activeCount}/${batch.capacity}).` },
        { status: 409 }
      );
    }
  }

  const { data, error } = await admin.rpc("activate_enrollment_idempotent", {
    p_enrollment_id: d.enrollmentId,
    p_admin_id: auth.actor.userId,
    p_batch_id: d.batchId ?? null,
    p_mentor_id: d.mentorId ?? null,
    p_start_date: d.startDate ?? null,
    p_end_date: d.endDate ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data?.ok) {
    return NextResponse.json({ error: data?.error ?? "Activation failed" }, { status: 400 });
  }

  return NextResponse.json(data);
}
