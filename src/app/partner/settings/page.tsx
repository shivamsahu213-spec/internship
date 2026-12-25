"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Institution Settings"
      description="Authorized college profile updates are managed through your SynoStack Campus relationship coordinator."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
