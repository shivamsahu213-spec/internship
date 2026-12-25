"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Assessments & Rubrics"
      description="Formal assessment rounds and evaluation rubrics appear once assigned to your domain."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
