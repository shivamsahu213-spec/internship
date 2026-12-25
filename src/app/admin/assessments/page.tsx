"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Academic Engine"
      title="Assessments & Question Banks"
      description="Configure formal rounds, practice banks, and server-only answer keys in Supabase."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
