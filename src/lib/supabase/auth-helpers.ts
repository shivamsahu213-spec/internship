import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/types";

export interface AuthenticatedActor {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  accountStatus: string;
  collegeIds: string[];
}

export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: userData, error } = await supabase.auth.getUser();
  if (error || !userData.user) return null;

  const admin = createSupabaseAdminClient();
  const db = admin ?? supabase;

  const { data: profile } = await db
    .from("profiles")
    .select("id, email, full_name, role_code, account_status")
    .eq("id", userData.user.id)
    .is("deleted_at", null)
    .single();

  if (!profile || profile.account_status === "Suspended" || profile.account_status === "Disabled") {
    return null;
  }

  const { data: memberships } = await db
    .from("college_memberships")
    .select("college_id")
    .eq("profile_id", userData.user.id)
    .eq("is_active", true);

  return {
    userId: profile.id,
    email: profile.email,
    role: (profile.role_code as UserRole) ?? "student",
    fullName: profile.full_name,
    accountStatus: profile.account_status,
    collegeIds: (memberships ?? []).map((m) => m.college_id as string),
  };
}

export async function requireRoles(allowed: UserRole[]) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  if (!allowed.includes(actor.role)) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Forbidden: insufficient role permissions" }, { status: 403 }),
    };
  }
  return { ok: true as const, actor };
}
