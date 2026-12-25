"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Operations"
      title="Guest Lectures"
      description="No guest lectures have been scheduled yet. Schedule sessions only with verified speakers."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
