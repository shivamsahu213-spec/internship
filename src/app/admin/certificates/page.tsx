"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Credentials"
      title="Certificate Registry"
      description="No certificates have been issued yet. Issued certificates appear here with verification and revocation controls."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
