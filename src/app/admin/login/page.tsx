"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg border-slate-300">
          <CardHeader className="space-y-3">
            <BrandLogo />
            <div>
              <CardTitle className="text-xl flex items-center gap-2"><Shield className="h-5 w-5 text-rose-600" /> Administrator Sign In</CardTitle>
              <CardDescription>Restricted governance access. Hidden URLs are not a security control.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isDemoMode()) {
                  toast.error("Public admin demo shortcuts are disabled in Production Mode.");
                  return;
                }
                toast.success("Entered Super Admin Demo Console.");
                router.push("/admin/dashboard");
              }}
            >
              <div className="space-y-1.5"><Label>Admin Email</Label><Input type="email" required defaultValue="admin.demo@cynostack.example" /></div>
              <div className="space-y-1.5"><Label>Password</Label><Input type="password" required defaultValue="demo-preview" /></div>
              <Button type="submit" variant="default" className="w-full" size="lg">Enter Admin Console <ArrowRight className="h-4 w-4" /></Button>
            </form>
            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400"><Lock className="h-3 w-3" /> Production enforces MFA + server RBAC + RLS</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
