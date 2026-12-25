import type { AppMode } from "@/types";

export function normalizeSupabaseUrl(raw?: string): string {
  if (!raw) return "";
  return raw.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}

export function getSupabaseUrl(): string {
  return normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function getSupabasePublicKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    ""
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublicKey());
}

export function getAppMode(): AppMode {
  const envMode = (process.env.APP_MODE ?? process.env.NEXT_PUBLIC_APP_MODE)?.toLowerCase();
  if (envMode === "production") {
    return "production";
  }
  return "demo";
}

export function isDemoMode(): boolean {
  return getAppMode() === "demo";
}

export function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

export const PLATFORM_DEFAULTS = {
  brandName: "SynoStack Campus",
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
  siteUrl: getAppUrl(),
} as const;
