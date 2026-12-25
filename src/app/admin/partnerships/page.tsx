"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Governance"
      title="Partnership Agreements & Settlements"
      description="Institutional agreements and offline manual settlement records appear here once MOUs are configured."
      actionHref="/admin/colleges"
      actionLabel="Manage Colleges"
    />
  );
}
