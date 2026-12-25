"use client";

import React from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";

export function LiveEmptyState({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">{eyebrow}</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">{title}</h1>
      </div>

      <div className="rounded-lg border border-[#DCE2E8] bg-white p-12 text-center space-y-3">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F4F6F8] text-[#556577]">
          <Inbox className="h-5 w-5" />
        </span>
        <p className="text-sm font-semibold text-[#10243A]">No records yet</p>
        <p className="text-xs text-[#556577] max-w-md mx-auto leading-relaxed">{description}</p>
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="inline-flex h-9 items-center rounded-md bg-[#10243A] px-4 text-xs font-medium text-white mt-2"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
