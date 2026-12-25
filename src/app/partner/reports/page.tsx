"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Institutional Portal"
      title="Reports & Exports"
      description="Structured CSV exports become available once student records exist for your institution."
      actionHref="/partner/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
