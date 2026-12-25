import type { AppMode } from "@/types";

export function getAppMode(): AppMode {
  const envMode = process.env.NEXT_PUBLIC_APP_MODE?.toLowerCase();
  const hasSupabase =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (envMode === "production" && hasSupabase) {
    return "production";
  }
  return "demo";
}

export function isDemoMode(): boolean {
  return getAppMode() === "demo";
}

export function isPaymentsEnabled(): boolean {
  return (
    getAppMode() === "production" &&
    process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true"
  );
}

export const PLATFORM_DEFAULTS = {
  brandName: "CynoStack Campus",
  tagline: "Learn. Build. Experience.",
  positioning:
    "Bridge the gap between academic learning and real-world industry experience.",
  programFeePaise: Number(process.env.NEXT_PUBLIC_DEFAULT_PROGRAM_FEE_PAISE ?? 600000),
  companyAllocationPaise: Number(
    process.env.NEXT_PUBLIC_DEFAULT_COMPANY_ALLOCATION_PAISE ?? 500000
  ),
  institutionAllocationPaise: Number(
    process.env.NEXT_PUBLIC_DEFAULT_INSTITUTION_ALLOCATION_PAISE ?? 100000
  ),
  durationMonths: Number(process.env.NEXT_PUBLIC_DEFAULT_DURATION_MONTHS ?? 6),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
