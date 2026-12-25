"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Operations"
      title="Mentors & Project Managers"
      description="No mentors have been appointed yet. Invite practitioners via Supabase Auth before assigning batches."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
