"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Batches"
      description="No batches are currently assigned to your institution."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
