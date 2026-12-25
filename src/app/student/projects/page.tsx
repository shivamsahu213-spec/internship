"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Sandbox Workspace"
      title="Assigned Projects"
      description="Active projects appear here only after an administrator or project manager explicitly assigns your team."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
