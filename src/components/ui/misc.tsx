import * as React from "react";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-100", className)}>
      <div
        className={cn("h-full rounded-full bg-indigo-600 transition-all duration-300", barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-200/70", className)} />;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "Enrollment Open": "bg-teal-50 text-teal-700 border-teal-200",
    "Coming Soon": "bg-indigo-50 text-indigo-700 border-indigo-200",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Valid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Settled: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Passed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Eligible: "bg-teal-50 text-teal-700 border-teal-200",
    "MOU Signed": "bg-teal-50 text-teal-700 border-teal-200",
    "In Progress": "bg-indigo-50 text-indigo-700 border-indigo-200",
    Available: "bg-sky-50 text-sky-700 border-sky-200",
    Submitted: "bg-amber-50 text-amber-700 border-amber-200",
    "Under Review": "bg-amber-50 text-amber-700 border-amber-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Onboarding: "bg-sky-50 text-sky-700 border-sky-200",
    "To Do": "bg-slate-100 text-slate-700 border-slate-200",
    Backlog: "bg-slate-100 text-slate-500 border-slate-200",
    Locked: "bg-slate-100 text-slate-500 border-slate-200",
    "Revision Required": "bg-rose-50 text-rose-700 border-rose-200",
    "At Risk": "bg-rose-50 text-rose-700 border-rose-200",
    Reversed: "bg-rose-50 text-rose-700 border-rose-200",
    Disputed: "bg-rose-50 text-rose-700 border-rose-200",
    Revoked: "bg-rose-50 text-rose-700 border-rose-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        map[status] ?? "bg-slate-100 text-slate-700 border-slate-200"
      )}
    >
      {status}
    </span>
  );
}
