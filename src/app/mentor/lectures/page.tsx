"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Mentor Workspace"
      title="Guest Lectures"
      description="No lectures are scheduled under your account yet."
      actionHref="/mentor/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
