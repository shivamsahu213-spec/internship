"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Academic Progression"
      title="Six-Month Learning Roadmap"
      description="Your personalized prerequisite-gated roadmap appears once your enrollment is active and linked to a program version."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
