"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Input, Label } from "@/components/ui/input";
import { EditorialImage } from "@/components/ui/editorial-image";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function StudentLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Authentication service is not configured.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push("/student/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F4F6F8]">
      <div className="hidden lg:flex lg:col-span-5 bg-[#10243A] p-10 flex-col justify-between text-white">
        <BrandLogo dark />
        <EditorialImage
          src="/images/auth/portal-desk.webp"
          alt="Illustrative study desk"
          label="Student Learning Workspace"
          aspectClass="aspect-[4/5]"
          className="border-white/15"
        />
        <p className="text-xs text-slate-400">Authenticated access protected by Supabase Auth and PostgreSQL Row Level Security.</p>
      </div>
      <div className="lg:col-span-7 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#DCE2E8] rounded-lg p-8 space-y-6">
          <div className="lg:hidden"><BrandLogo /></div>
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-[#10243A]">Student Sign In</h1>
            <p className="text-sm text-[#556577]">Sign in with your registered email and password.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/auth/forgot-password" className="text-xs text-[#137F78] hover:underline">Forgot password?</Link>
              </div>
              <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" disabled={loading} className="w-full h-11 rounded-md bg-[#10243A] text-sm font-medium text-white hover:bg-[#16304C] transition-colors cursor-pointer disabled:opacity-60">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
          <p className="text-center text-xs text-[#556577] border-t border-[#DCE2E8] pt-4">
            New student? <Link href="/student/register" className="font-medium text-[#137F78] hover:underline">Create an application</Link>
          </p>
          <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
            <Lock className="h-3 w-3" /> Session verified server-side
          </p>
        </div>
      </div>
    </div>
  );
}
