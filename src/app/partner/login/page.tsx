"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Input, Label } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { toast.error("Authentication service unavailable."); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    const me = await fetch("/api/auth/me").then((r) => r.json()).catch(() => null);
    if (!["college_principal", "college_coordinator", "super_admin"].includes(me?.actor?.role)) {
      await supabase.auth.signOut();
      toast.error("Access denied: authorized institutional account required.");
      return;
    }
    router.push("/partner/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6F8] p-4">
      <div className="w-full max-w-md bg-white border border-[#DCE2E8] rounded-lg p-8 space-y-6">
        <BrandLogo />
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-[#10243A]">Institutional Sign In</h1>
          <p className="text-sm text-[#556577]">Authorized college principals and coordinators only.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5"><Label>Official Email</Label><Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="space-y-1.5">
            <div className="flex justify-between"><Label>Password</Label><Link href="/auth/forgot-password" className="text-xs text-[#137F78] hover:underline">Forgot?</Link></div>
            <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="w-full h-11 rounded-md bg-[#10243A] text-sm font-medium text-white hover:bg-[#16304C] cursor-pointer disabled:opacity-60">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400"><Lock className="h-3 w-3" /> Tenant isolation enforced by RLS</p>
      </div>
    </div>
  );
}
