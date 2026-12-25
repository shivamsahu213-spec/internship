"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Announcements"
      description="No institutional announcements have been published yet."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
