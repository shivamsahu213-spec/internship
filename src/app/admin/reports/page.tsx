"use client";

import { LiveEmptyState } from "@/components/ui/live-section";

export default function Page() {
  return (
    <LiveEmptyState
      eyebrow="Reporting"
      title="Reports & Exports"
      description="Verified student, attendance, and financial CSV exports activate as live database records accumulate."
      actionHref="/admin/dashboard"
      actionLabel="Back to Dashboard"
    />
  );
}
