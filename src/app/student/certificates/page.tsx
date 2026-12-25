"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Credentials"
      title="Certificates"
      description="Certificates are issued only after all configured attendance, assessment, and capstone requirements are satisfied."
      actionHref="/verify-certificate"
      actionLabel="Open Certificate Verifier"
    />
  );
}
