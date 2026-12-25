import type { SupabaseClient } from "@supabase/supabase-js";

export interface ProgramReadinessReport {
  ready: boolean;
  blockers: string[];
  checks: {
    hasPublishedVersion: boolean;
    hasActiveLessons: boolean;
    hasOpenBatchWithMentor: boolean;
    hasValidCapacity: boolean;
  };
}

/**
 * Server-side readiness gate before opening a program for Enrollment Open / Active.
 * Keeps program visibility, curriculum publication, enrollment availability, and batch
 * activation separated and auditable.
 */
export async function checkProgramReadiness(
  admin: SupabaseClient,
  programId: string
): Promise<ProgramReadinessReport> {
  const { data: pubVer } = await admin
    .from("program_versions")
    .select("id, published_at, is_current")
    .eq("program_id", programId)
    .eq("is_current", true)
    .not("published_at", "is", null)
    .maybeSingle();

  let hasActiveLessons = false;
  if (pubVer) {
    const { data: months } = await admin
      .from("curriculum_months")
      .select("id, modules(id, is_active, lessons(id, is_active))")
      .eq("program_version_id", pubVer.id)
      .eq("is_active", true);
    for (const m of months ?? []) {
      for (const mod of (m.modules ?? []) as { is_active?: boolean; lessons?: { is_active?: boolean }[] }[]) {
        if (mod.is_active && (mod.lessons ?? []).some((l) => l.is_active)) {
          hasActiveLessons = true;
          break;
        }
      }
      if (hasActiveLessons) break;
    }
  }

  const { data: batches } = await admin
    .from("batches")
    .select("id, status, mentor_id, capacity")
    .eq("program_id", programId)
    .in("status", ["Upcoming", "Open", "Active"]);

  const hasValidCapacity = (batches ?? []).some((b) => Number(b.capacity ?? 0) > 0);
  const hasOpenBatchWithMentor = (batches ?? []).some(
    (b) => Boolean(b.mentor_id) && Number(b.capacity ?? 0) > 0
  );

  const blockers: string[] = [];
  if (!pubVer) blockers.push("No published current curriculum version exists.");
  if (!hasActiveLessons) blockers.push("No active lessons exist under the published curriculum version.");
  if (!hasValidCapacity) blockers.push("No eligible batch with capacity > 0 is configured.");
  if (!hasOpenBatchWithMentor) blockers.push("No eligible batch has an assigned qualified mentor.");

  return {
    ready: blockers.length === 0,
    blockers,
    checks: {
      hasPublishedVersion: Boolean(pubVer),
      hasActiveLessons,
      hasOpenBatchWithMentor,
      hasValidCapacity,
    },
  };
}
