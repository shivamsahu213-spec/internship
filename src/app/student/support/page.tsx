"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Help Desk"
      title="Support Tickets"
      description="No support tickets have been opened under your account yet."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
