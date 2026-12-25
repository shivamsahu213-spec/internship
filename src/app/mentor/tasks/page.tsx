"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Project Tasks"
      description="Tasks from projects you are assigned to review appear here automatically."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
