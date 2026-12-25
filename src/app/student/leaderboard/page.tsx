"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Cohort Progress"
      title="Leaderboard"
      description="Cohort rankings are enabled only once active batch evaluation data exists."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
