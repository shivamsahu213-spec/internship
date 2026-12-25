"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Governance"
      title="Platform Settings"
      description="Default pricing (INR 6,000 = INR 5,000 company + INR 1,000 approved college MOU), offline payment policy, and certificate rules are stored in Supabase platform_settings."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
