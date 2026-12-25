"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Account"
      title="Profile Settings"
      description="Manage your profile details and consent preferences after signing in."
      actionHref="/student/dashboard"
      actionLabel="Back to Overview"
    />
  );
}
