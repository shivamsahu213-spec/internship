"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Sandbox Management"
      title="Project Tasks"
      description="No project tasks exist in the database yet."
      actionHref="/admin/projects"
      actionLabel="View Projects"
    />
  );
}
