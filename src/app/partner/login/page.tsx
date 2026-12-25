"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Lock, FlaskConical } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { toast } from "sonner";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("principal.demo@siet.example.edu");
  const [password, setPassword] = useState("demo-preview");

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
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isDemoMode()) {
                  toast.error("Verified institutional Supabase login is required in Production Mode.");
                  return;
                }
                toast.success("Entered SIET Institutional Demo Portal.");
                router.push("/partner/dashboard");
              }}
            >
              <div className="space-y-1.5"><Label>Institutional Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
              <Button type="submit" variant="primary" className="w-full" size="lg">
                Sign In to College Portal <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            {isDemoMode() && (
              <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900">
                <p className="font-semibold flex items-center gap-1"><FlaskConical className="h-3.5 w-3.5" /> Demo Mode Isolation Preview</p>
                <p className="mt-0.5">Shows only Sahyadri Institute (SIET) records. Other colleges&apos; students and ledger rows remain hidden.</p>
              </div>
            )}
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" /> Enforced via PostgreSQL RLS in production
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
