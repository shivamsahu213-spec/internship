"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Academic Performance"
      description="Performance charts populate automatically from verified student assessment and progress records."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
