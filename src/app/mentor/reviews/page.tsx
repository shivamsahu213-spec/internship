"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Submission Reviews"
      description="No student submissions are currently awaiting review."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
