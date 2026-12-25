"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Engineering Evaluation"
      title="Assessments & Challenges"
      description="Formal and practice assessments unlock per module once your enrollment is activated. Answer keys remain strictly server-side."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
