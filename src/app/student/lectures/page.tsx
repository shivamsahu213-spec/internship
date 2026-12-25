"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Guest Sessions"
      title="Guest Lectures"
      description="No guest lectures are scheduled yet. Approved sessions appear here automatically."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
