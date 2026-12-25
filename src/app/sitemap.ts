import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const staticPaths = [
    "",
    "/programs",
    "/internship",
    "/live-projects",
    "/how-it-works",
    "/college-partnership",
    "/about",
    "/contact",
    "/apply",
    "/verify-certificate",
    "/privacy",
    "/terms",
    "/refund-policy",
    "/academic-integrity",
    "/code-of-conduct",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data: programs } = await admin
      .from("programs")
      .select("slug, updated_at")
      .in("status", ["Coming Soon", "Enrollment Open", "Active"])
      .is("deleted_at", null);

    for (const p of programs ?? []) {
      entries.push({
        url: `${baseUrl}/programs/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
