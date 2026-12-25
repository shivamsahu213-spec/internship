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

/**
 * STRICT MODE RESOLUTION:
 * Defaults to "production". NEVER silently falls back to "demo".
 * Demo mode activates ONLY when explicitly opted into via APP_MODE=demo
 * or NEXT_PUBLIC_APP_MODE=demo.
 */
export function getAppMode(): AppMode {
  const mode = (
    process.env.NEXT_PUBLIC_APP_MODE ??
    process.env.APP_MODE ??
    "production"
  ).toLowerCase();

  return mode === "demo" ? "demo" : "production";
}

export function isDemoMode(): boolean {
  return getAppMode() === "demo";
}

export function isProductionMode(): boolean {
  return getAppMode() === "production";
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
    "Develop practical skills through structured technical training, assessments and supervised industry projects.",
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
