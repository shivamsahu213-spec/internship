"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(isDemoMode() ? "principal.demo@siet.example.edu" : "");
  const [password, setPassword] = useState(isDemoMode() ? "demo-preview" : "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemoMode()) {
      toast.success("Entered SIET Institutional Demo Portal.");
      router.push("/partner/dashboard");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { toast.error("Supabase Auth is not configured."); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    const me = await fetch("/api/auth/me").then((r) => r.json()).catch(() => null);
    if (!["college_principal", "college_coordinator", "super_admin"].includes(me?.actor?.role)) {
      await supabase.auth.signOut();
      toast.error("Access denied: Authorized college account required.");
      return;
    }
    router.push("/partner/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-3">
            <BrandLogo />
            <div>
              <CardTitle className="text-xl flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600" /> Institutional Partner Sign In
              </CardTitle>
              <CardDescription>Authorized principals, HODs, and placement officers only.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-1.5"><Label>Institutional Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>Password</Label>
                  <Link href="/auth/forgot-password" className="text-[11px] text-indigo-600 hover:underline">Forgot?</Link>
                </div>
                <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="primary" className="w-full" size="lg" disabled={loading}>
                {loading ? "Signing in..." : "Sign In to College Portal"} <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" /> Enforced via Supabase Auth & PostgreSQL RLS
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
