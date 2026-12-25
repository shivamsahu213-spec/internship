"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Attendance Summary"
      description="Attendance summaries appear once mentors record session attendance for your enrolled batches."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
