import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "@/lib/config";

/**
 * SERVER-ONLY Supabase Administrative Client.
 * Uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS for trusted server operations
 * (e.g., creating student invites, idempotent enrollment activation, audit logs).
 * NEVER import this module from any Client Component.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error("Security violation: createSupabaseAdminClient cannot run in the browser.");
  }

  const url = getSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
