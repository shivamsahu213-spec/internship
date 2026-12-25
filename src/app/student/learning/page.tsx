"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Learning Workspace"
      title="Lessons"
      description="Lessons unlock after your enrollment is activated and a program module is assigned."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
