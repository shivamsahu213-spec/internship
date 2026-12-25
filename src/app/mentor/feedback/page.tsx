"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Feedback History"
      description="Mentor evaluation records are logged here after reviewing student deliverables."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
