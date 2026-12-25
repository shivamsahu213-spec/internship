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
import { useDemoStore } from "@/lib/demo-store";
import { toast } from "sonner";

export default function StudentLoginPage() {
  const router = useRouter();
  const { setActiveStudentId } = useDemoStore();
  const [email, setEmail] = useState("aarav.demo@student.example.edu");
  const [password, setPassword] = useState("demo-preview");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDemoMode()) {
      toast.error("Supabase Authentication is required in Production Mode.");
      return;
    }
    setActiveStudentId("stu-aarav");
    toast.success("Entered Student Demo Workspace (Aarav Kulkarni).");
    router.push("/student/dashboard");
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
              <CardDescription>Access your 6-month roadmap, assessments, and live projects.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="primary" className="w-full" size="lg">
                Sign In <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {isDemoMode() && (
              <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-xs text-teal-800 space-y-1">
                <p className="font-semibold flex items-center gap-1"><FlaskConical className="h-3.5 w-3.5" /> Demo Mode Shortcut Active</p>
                <p>Clicking Sign In enters Aarav Kulkarni&apos;s fictional workspace. Disabled automatically in Production Mode.</p>
              </div>
            )}

            <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
              New intern?{" "}
              <Link href="/student/register" className="font-semibold text-indigo-600 hover:underline">
                Register with College Code
              </Link>
            </div>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" /> Secured by Supabase Auth & RLS in production
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
