"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Attendance"
      title="Attendance Records"
      description="Attendance entries are recorded by authorized mentors during scheduled sessions."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
