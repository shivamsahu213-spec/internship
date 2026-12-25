"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FlaskConical, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useDemoStore } from "@/lib/demo-store";
import { toast } from "sonner";

export default function StudentLoginPage() {
  const router = useRouter();
  const { setActiveStudentId } = useDemoStore();
  const [email, setEmail] = useState(isDemoMode() ? "aarav.demo@student.example.edu" : "");
  const [password, setPassword] = useState(isDemoMode() ? "demo-preview" : "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemoMode()) {
      setActiveStudentId("stu-aarav");
      toast.success("Entered Student Demo Workspace.");
      router.push("/student/dashboard");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      toast.error("Supabase Auth is not configured.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Signed in successfully.");
    router.push("/student/dashboard");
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
              <CardTitle className="text-xl">Student Portal Sign In</CardTitle>
              <CardDescription>Access your application status, roadmap, assessments, and projects.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/auth/forgot-password" className="text-[11px] font-medium text-indigo-600 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="primary" className="w-full" size="lg" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"} <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {isDemoMode() && (
              <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-xs text-teal-800 space-y-1">
                <p className="font-semibold flex items-center gap-1"><FlaskConical className="h-3.5 w-3.5" /> Demo Mode Active</p>
                <p>Disabled automatically when APP_MODE=production.</p>
              </div>
            )}

            <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
              New intern?{" "}
              <Link href="/student/register" className="font-semibold text-indigo-600 hover:underline">
                Register with College Code
              </Link>
            </div>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" /> Secured by Supabase Auth & PostgreSQL RLS
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
