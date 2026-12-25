"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Academic Engine"
      title="Curriculum Editor"
      description="Manage versioned 24-week modules, lessons, and prerequisite rules directly in Supabase."
      actionHref="/admin/programs"
      actionLabel="View Programs"
    />
  );
}
