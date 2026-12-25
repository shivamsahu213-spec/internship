"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Operations"
      title="Enrollments"
      description="Manage enrollment lifecycle states (Pending Activation, Active, On Hold, Completed) from the Students view."
      actionHref="/admin/students"
      actionLabel="Open Students"
    />
  );
}
