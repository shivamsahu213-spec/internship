"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Assigned Students"
      description="Students assigned to your active batches will appear here with prerequisite override audit controls."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
