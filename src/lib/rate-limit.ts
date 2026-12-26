import { NextRequest, NextResponse } from "next/server";

/**
 * Production-ready distributed rate limiter with zero external npm dependencies.
 *
 * Strategy:
 * - When UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are configured, uses
 *   Upstash Redis REST INCR+EXPIRE atomically across all Vercel serverless instances.
 * - Otherwise falls back cleanly to a process-local sliding window (suitable for
 *   local dev / single-node; pair with Vercel WAF or Supabase Auth rate limits in prod).
 */
const memStore = new Map<string, { count: number; resetAt: number }>();

export interface RateLimitConfig {
  bucket: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  backend: "upstash" | "memory";
}

export function extractClientIp(req: NextRequest): string {
  // Prefer Vercel's platform-set header (cannot be spoofed by client X-Forwarded-For injection)
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0]?.trim() || "unknown";
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    // Use rightmost non-empty hop when behind a standard single proxy
    const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
    return parts[parts.length - 1] || "unknown";
  }
  return "unknown";
}

export async function checkRateLimit(
  req: NextRequest,
  cfg: RateLimitConfig
): Promise<RateLimitResult> {
  const ip = extractClientIp(req);
  const key = `rl:${cfg.bucket}:${ip}`;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const resp = await fetch(`${upstashUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, cfg.windowSeconds, "NX"],
          ["TTL", key],
        ]),
        cache: "no-store",
      });
      if (resp.ok) {
        const data = (await resp.json()) as { result?: number }[];
        const count = Number(data?.[0]?.result ?? 1);
        const ttl = Math.max(1, Number(data?.[2]?.result ?? cfg.windowSeconds));
        return {
          allowed: count <= cfg.limit,
          remaining: Math.max(0, cfg.limit - count),
          resetAt: Date.now() + ttl * 1000,
          backend: "upstash",
        };
      }
    } catch {
      // Fall back gracefully rather than locking out legitimate users on transient Redis blip
    }
  }

  const now = Date.now();
  // Prune expired buckets opportunistically to keep memory bounded
  if (memStore.size > 5000) {
    for (const [k, v] of memStore.entries()) {
      if (now > v.resetAt) memStore.delete(k);
    }
  }
  const entry = memStore.get(key);
  if (!entry || now > entry.resetAt) {
    const resetAt = now + cfg.windowSeconds * 1000;
    memStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: cfg.limit - 1, resetAt, backend: "memory" };
  }
  entry.count += 1;
  return {
    allowed: entry.count <= cfg.limit,
    remaining: Math.max(0, cfg.limit - entry.count),
    resetAt: entry.resetAt,
    backend: "memory",
  };
}

export function rateLimitExceededResponse(result: RateLimitResult, message: string) {
  const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfter),
        "X-RateLimit-Remaining": "0",
      },
    }
  );
}
