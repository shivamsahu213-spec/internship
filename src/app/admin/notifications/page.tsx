"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Communications"
      title="Notifications & Announcements"
      description="No platform announcements have been broadcast yet."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
