"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  dark = false,
  compact = false,
  className,
}: {
  dark?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
          dark
            ? "bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30"
            : "bg-navy-900 text-teal-400 shadow-xs"
        )}
      >
        <Layers className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-sm font-bold tracking-tight",
              dark ? "text-white" : "text-navy-900"
            )}
          >
            CynoStack <span className={dark ? "text-teal-300" : "text-indigo-600"}>Campus</span>
          </span>
          <span
            className={cn(
              "text-[10px] font-medium tracking-wide uppercase mt-0.5",
              dark ? "text-slate-400" : "text-slate-500"
            )}
          >
            Learn. Build. Experience.
          </span>
        </span>
      )}
    </Link>
  );
}
