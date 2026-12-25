"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Assigned Batches"
      description="No batches have been assigned to your mentor account yet."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
