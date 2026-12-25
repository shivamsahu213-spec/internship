import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/programs", "/internship", "/live-projects", "/how-it-works", "/college-partnership", "/about", "/contact", "/apply", "/verify-certificate", "/privacy", "/terms", "/refund-policy", "/academic-integrity", "/code-of-conduct"],
        disallow: ["/student", "/partner", "/mentor", "/admin", "/api", "/auth", "/demo"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
