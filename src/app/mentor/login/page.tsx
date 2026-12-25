"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Users, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { toast } from "sonner";

export default function MentorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("priya.mentor@cynostack.example");
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-3">
            <BrandLogo />
            <div>
              <CardTitle className="text-xl flex items-center gap-2"><Users className="h-5 w-5 text-amber-600" /> Mentor Portal Sign In</CardTitle>
              <CardDescription>Assigned industry mentors & project managers only.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isDemoMode()) {
                  toast.error("Supabase Mentor authentication required in Production Mode.");
                  return;
                }
                toast.success("Entered Mentor Demo Workspace.");
                router.push("/mentor/dashboard");
              }}
            >
              <div className="space-y-1.5"><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Password</Label><Input type="password" required defaultValue="demo-preview" /></div>
              <Button type="submit" variant="primary" className="w-full" size="lg">Enter Mentor Portal <ArrowRight className="h-4 w-4" /></Button>
            </form>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400"><Lock className="h-3 w-3" /> Restricted to assigned batches & projects via RLS</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
