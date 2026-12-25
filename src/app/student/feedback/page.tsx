"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Evaluation History"
      title="Mentor Feedback"
      description="Written feedback from appointed mentors appears here after your submissions are reviewed."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
