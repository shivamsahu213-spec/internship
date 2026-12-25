"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDemoStore } from "@/lib/demo-store";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { state, registerDemoStudent } = useDemoStore();
  const initialProgram = params.get("program") ?? "full-stack-web-development";
  const initialCode = params.get("college") ?? "SIET2026";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    collegeCode: initialCode,
    department: "CSE",
    semester: "Sem 6",
    programSlug: initialProgram,
    consent: true,
  });

  const matchedCollege = state.colleges.find(
    (c) => c.code.toUpperCase() === form.collegeCode.trim().toUpperCase()
  );
  const selectedProgram =
    state.programs.find((p) => p.slug === form.programSlug) ?? state.programs[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please accept the demo data consent notice.");
      return;
    }
    const created = registerDemoStudent({
      name: form.name,
      email: form.email,
      phone: form.phone,
      collegeCode: form.collegeCode,
      department: form.department,
      semester: form.semester,
      programSlug: form.programSlug,
    });
    toast.success(`Demo enrollment created: ${created.enrollmentRef}`);
    router.push("/student/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="mx-auto w-full max-w-4xl px-4 py-8 flex-1">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo />
          <Link href="/student/login" className="text-sm font-medium text-indigo-600 hover:underline">
            Already registered? Sign In
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Student Registration (Demo Preview)</CardTitle>
              <CardDescription>
                Enroll into a simulated cohort. No real payment or personal data storage occurs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Full Name *</Label>
                  <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Priya Deshpande (Demo)" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Email Address *</Label>
                    <Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="student@example.edu" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone Number *</Label>
                    <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 90000 00000" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Program Track *</Label>
                  <Select value={form.programSlug} onChange={(e) => setForm({ ...form, programSlug: e.target.value })}>
                    {state.programs.map((p) => (
                      <option key={p.id} value={p.slug}>{p.title} ({p.status})</option>
                    ))}
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label>College Code</Label>
                    <Input value={form.collegeCode} onChange={(e) => setForm({ ...form, collegeCode: e.target.value })} placeholder="SIET2026" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Department</Label>
                    <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="CSE / BBA" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Semester / Year</Label>
                    <Input value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} placeholder="Sem 6" />
                  </div>
                </div>

                {matchedCollege && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Matched partner: <strong>{matchedCollege.name}</strong> ({matchedCollege.agreementRef})
                  </p>
                )}

                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span>
                    I understand this is a fictional demonstration environment and no live payment or government/placement guarantee applies.
                  </span>
                </label>

                <Button type="submit" variant="primary" className="w-full" size="lg">
                  Complete Demo Enrollment <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5 h-fit border-indigo-200">
            <CardHeader>
              <CardTitle className="text-base">Simulated Fee Breakdown</CardTitle>
              <CardDescription>{selectedProgram.title}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Program Duration</span>
                <span className="font-semibold">{selectedProgram.durationMonths} Months</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Company Delivery Allocation</span>
                <span className="font-semibold">{formatINRFromPaise(selectedProgram.companyAllocationPaise)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Approved Institutional MOU</span>
                <span className="font-semibold text-indigo-700">{formatINRFromPaise(selectedProgram.institutionAllocationPaise)}</span>
              </div>
              <div className="flex justify-between py-2 text-base font-bold text-navy-900">
                <span>Total Program Fee</span>
                <span>{formatINRFromPaise(selectedProgram.feePaise)}</span>
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800 flex gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Live Razorpay checkout is disabled in Demo Mode. Submitting creates a simulated Pending ledger entry for preview.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function StudentRegisterPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading registration...</div>}>
      <RegisterInner />
    </Suspense>
  );
}
