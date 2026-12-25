"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Sandbox Management"
      title="Projects & Templates"
      description="No active projects have been assigned yet. Distinguish templates from live assignments explicitly."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
