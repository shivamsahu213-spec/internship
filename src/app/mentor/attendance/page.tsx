"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Attendance Management"
      description="Session attendance controls appear once a batch lecture is scheduled."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
