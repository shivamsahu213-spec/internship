"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, ArrowRight, Info } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/config";
import { useDemoStore } from "@/lib/demo-store";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { state, registerDemoStudent } = useDemoStore();
  const demo = isDemoMode();

  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    collegeName: "",
    university: "",
    collegeCode: params.get("college") ?? "",
    degree: "B.Tech / BE",
    department: "CSE",
    academicYear: "3rd Year",
    semester: "Sem 6",
    graduationYear: "2027",
    programSlug: params.get("program") ?? "full-stack-web-development",
    consent: true,
  });

  const selectedProgram =
    state.programs.find((p) => p.slug === form.programSlug) ?? state.programs[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please accept the terms and privacy policy.");
      return;
    }

    if (demo) {
      const created = registerDemoStudent({
        name: form.fullName,
        email: form.email,
        phone: form.phone,
        collegeCode: form.collegeCode || "SIET2026",
        department: form.department,
        semester: form.semester,
        programSlug: form.programSlug,
      });
      toast.success(`Application submitted (Demo): ${created.enrollmentRef}`);
      router.push("/student/dashboard");
      return;
    }

    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          collegeName: form.collegeName || undefined,
          collegeCode: form.collegeCode || undefined,
          university: form.university || undefined,
          degree: form.degree,
          department: form.department,
          academicYear: form.academicYear,
          semester: form.semester,
          graduationYear: Number(form.graduationYear),
          programSlug: form.programSlug,
          consent: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Registration failed.");
        setSubmitting(false);
        return;
      }
      setSubmittedRef(json.applicationRef);
      toast.success("Application received! Awaiting enrollment & offline payment verification.");
    } catch {
      toast.error("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <DemoBanner />
        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg text-center p-6 space-y-4">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <h1 className="text-xl font-bold text-navy-900">Application Received</h1>
            <p className="text-sm text-slate-600">
              Your internship application has been received. Your learning workspace will be activated after enrollment and payment verification.
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1.5 text-left">
              <p><strong>Application Reference:</strong> <span className="font-mono text-indigo-700">{submittedRef}</span></p>
              <p><strong>Account Status:</strong> Active</p>
              <p><strong>Application Status:</strong> Submitted</p>
              <p><strong>Payment Status:</strong> Pending (Offline verification by admin)</p>
              <p><strong>Enrollment Status:</strong> Pending Activation</p>
            </div>
            <Link href="/student/login">
              <Button variant="primary">Sign In to View Status <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DemoBanner />
      <div className="mx-auto w-full max-w-5xl px-4 py-8 flex-1">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo />
          <Link href="/student/login" className="text-sm font-medium text-indigo-600 hover:underline">
            Already registered? Sign In
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Student Internship Registration</CardTitle>
              <CardDescription>
                Create your account and submit your internship application. Access activates after offline payment verification and administrator approval.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Full Name *</Label><Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Full name as on certificate" /></div>
                  <div className="space-y-1.5"><Label>Mobile Number *</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 90000 00000" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Email Address *</Label><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@college.edu" /></div>
                  {!demo && (
                    <div className="space-y-1.5"><Label>Password (min 8 chars) *</Label><Input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Strong password" /></div>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5"><Label>College Enrollment Code</Label><Input value={form.collegeCode} onChange={(e) => setForm({ ...form, collegeCode: e.target.value })} placeholder="Optional e.g. DEMO001" /></div>
                  <div className="space-y-1.5 sm:col-span-2"><Label>College / Institution Name</Label><Input value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} placeholder="Name of your college" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>University (if applicable)</Label><Input value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} placeholder="Affiliated university" /></div>
                  <div className="space-y-1.5"><Label>Degree *</Label><Input required value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="B.Tech / BCA / BBA / MCA" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5"><Label>Branch / Department *</Label><Input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="CSE / IT / BBA" /></div>
                  <div className="space-y-1.5"><Label>Academic Year *</Label><Input required value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} placeholder="3rd Year" /></div>
                  <div className="space-y-1.5"><Label>Semester & Grad Year *</Label><div className="flex gap-2"><Input required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} placeholder="Sem 6" /><Input required type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="w-24" /></div></div>
                </div>
                <div className="space-y-1.5">
                  <Label>Preferred Internship Domain *</Label>
                  <Select value={form.programSlug} onChange={(e) => setForm({ ...form, programSlug: e.target.value })}>
                    {state.programs.map((p) => (
                      <option key={p.id} value={p.slug}>{p.title} ({p.status})</option>
                    ))}
                  </Select>
                </div>

                <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                  <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5" />
                  <span>
                    I consent to the <Link href="/terms" className="text-indigo-600 underline">Terms of Service</Link> and <Link href="/privacy" className="text-indigo-600 underline">Privacy Policy</Link> and understand that enrollment activates only after offline payment verification.
                  </span>
                </label>

                <Button type="submit" variant="primary" className="w-full" size="lg" disabled={submitting}>
                  {submitting ? "Submitting Application..." : "Submit Registration Application"} <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 h-fit border-indigo-200">
            <CardHeader>
              <CardTitle className="text-base">Program Fee Summary</CardTitle>
              <CardDescription>{selectedProgram.title}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-600">Duration</span>
                <span className="font-semibold">{selectedProgram.durationMonths} Months</span>
              </div>
              <div className="flex justify-between py-2 text-base font-bold text-navy-900">
                <span>Total Program Fee</span>
                <span>{formatINRFromPaise(selectedProgram.feePaise)}</span>
              </div>
              <div className="rounded-lg bg-sky-50 border border-sky-200 p-3 text-xs text-sky-900 flex gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>No Online Payment Required Here.</strong> Fees are collected externally via UPI, Bank Transfer, Cash, Cheque, or DD and verified manually by SynoStack Campus administrators.
                </span>
              </div>
              <p className="text-[11px] text-slate-500 flex gap-1.5 items-start">
                <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
                We never collect card details, banking credentials, or UPI PINs.
              </p>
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
