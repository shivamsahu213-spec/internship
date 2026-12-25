"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Deliverables"
      title="Assigned Tasks"
      description="No assignments or sprint tasks have been assigned to your account yet."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
