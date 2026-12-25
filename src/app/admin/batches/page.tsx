"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Operations"
      title="Batches"
      description="No batches have been scheduled yet. Create programs and appoint mentors before opening enrollment batches."
      actionHref="/admin/programs"
      actionLabel="View Programs"
    />
  );
}
