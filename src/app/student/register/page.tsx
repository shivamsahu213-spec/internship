"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Info, ShieldCheck, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Input, Label, Select } from "@/components/ui/input";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

interface ProgOption {
  id: string;
  slug: string;
  title: string;
  duration_months: number;
  fee_paise: number;
  status: string;
}

function RegisterInner() {
  const params = useSearchParams();
  const [programs, setPrograms] = useState<ProgOption[]>([]);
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
    degree: "",
    department: "",
    academicYear: "",
    semester: "",
    graduationYear: "2027",
    programSlug: params.get("program") ?? "",
    consent: false,
  });

  useEffect(() => {
    fetch("/api/public/programs")
      .then((r) => r.json())
      .then((j) => {
        const list: ProgOption[] = j.programs ?? [];
        setPrograms(list);
        if (!form.programSlug && list.length > 0) {
          setForm((prev) => ({ ...prev, programSlug: list[0].slug }));
        }
      })
      .catch(() => setPrograms([]));
  }, [form.programSlug]);

  const selectedProgram = programs.find((p) => p.slug === form.programSlug);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please accept the terms and privacy policy.");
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
          ...form,
          graduationYear: Number(form.graduationYear),
          collegeCode: form.collegeCode || undefined,
          collegeName: form.collegeName || undefined,
          university: form.university || undefined,
          consent: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Registration failed.");
      } else {
        setSubmittedRef(json.applicationRef);
        toast.success("Application submitted successfully.");
      }
    } catch {
      toast.error("Network error submitting application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F8] p-4">
        <div className="w-full max-w-lg bg-white border border-[#DCE2E8] rounded-lg p-8 text-center space-y-4">
          <CheckCircle2 className="h-11 w-11 text-[#137F78] mx-auto" />
          <h1 className="text-xl font-semibold text-[#10243A]">Application Received</h1>
          <p className="text-sm text-[#556577]">
            Your internship application has been received. Your learning workspace will be activated after enrollment and payment verification.
          </p>
          <div className="rounded-md bg-[#F4F6F8] border border-[#DCE2E8] p-4 text-xs text-left space-y-1.5 text-[#25364A]">
            <p><strong>Reference:</strong> <span className="font-mono">{submittedRef}</span></p>
            <p><strong>Application Status:</strong> Submitted</p>
            <p><strong>Payment Status:</strong> Pending (Offline verification)</p>
            <p><strong>Enrollment Status:</strong> Pending Activation</p>
          </div>
          <Link href="/student/login" className="inline-flex h-10 items-center gap-2 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white">
            Sign In <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F8] py-8 px-4">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link href="/student/login" className="text-sm font-medium text-[#137F78] hover:underline">Already registered? Sign In</Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 bg-white border border-[#DCE2E8] rounded-lg p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="text-2xl font-semibold text-[#10243A]">Student Internship Registration</h1>
              <p className="text-sm text-[#556577] mt-1">Submit your academic profile. Access activates only after manual payment verification and admin approval.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Full Name *</Label><Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
                <div className="space-y-1"><Label>Mobile Number *</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Email Address *</Label><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-1"><Label>Password (min 8 characters) *</Label><Input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1"><Label>College Enrollment Code</Label><Input value={form.collegeCode} onChange={(e) => setForm({ ...form, collegeCode: e.target.value })} placeholder="If provided" /></div>
                <div className="space-y-1 sm:col-span-2"><Label>College Name</Label><Input value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label>University (optional)</Label><Input value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} /></div>
                <div className="space-y-1"><Label>Degree *</Label><Input required value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="B.Tech / BCA / BBA / MCA" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1"><Label>Branch / Dept *</Label><Input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
                <div className="space-y-1"><Label>Academic Year *</Label><Input required value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} /></div>
                <div className="space-y-1"><Label>Semester *</Label><Input required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} /></div>
                <div className="space-y-1"><Label>Grad Year *</Label><Input required type="number" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} /></div>
              </div>
              <div className="space-y-1">
                <Label>Preferred Internship Domain *</Label>
                <Select required value={form.programSlug} onChange={(e) => setForm({ ...form, programSlug: e.target.value })}>
                  <option value="">Select a program</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.slug}>{p.title} ({p.status})</option>
                  ))}
                </Select>
              </div>
              <label className="flex items-start gap-2 text-xs text-[#556577] cursor-pointer pt-1">
                <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5" />
                <span>I agree to the <Link href="/terms" className="text-[#137F78] underline">Terms</Link> and <Link href="/privacy" className="text-[#137F78] underline">Privacy Policy</Link>.</span>
              </label>
              <button type="submit" disabled={submitting} className="w-full h-11 rounded-md bg-[#10243A] text-sm font-medium text-white hover:bg-[#16304C] cursor-pointer disabled:opacity-60">
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>

          <aside className="lg:col-span-4 h-fit bg-white border border-[#DCE2E8] rounded-lg p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#10243A]">Enrollment Summary</h2>
            {selectedProgram ? (
              <div className="space-y-2 text-sm">
                <p className="font-medium text-[#10243A]">{selectedProgram.title}</p>
                <p className="text-xs text-[#556577]">{selectedProgram.duration_months} months · {selectedProgram.status}</p>
                <p className="text-2xl font-semibold text-[#10243A] pt-2 border-t border-[#DCE2E8]">{formatINRFromPaise(selectedProgram.fee_paise)}</p>
              </div>
            ) : (
              <p className="text-xs text-[#556577]">Select a program to inspect its duration and fee.</p>
            )}
            <div className="rounded-md bg-[#F4F6F8] border border-[#DCE2E8] p-3 text-xs text-[#25364A] flex gap-2">
              <Info className="h-4 w-4 text-[#137F78] shrink-0 mt-0.5" />
              <span>Fees are collected externally via approved offline methods and verified manually by administrators.</span>
            </div>
            <p className="text-[11px] text-[#556577] flex gap-1.5 items-start">
              <ShieldCheck className="h-4 w-4 text-[#137F78] shrink-0" />
              No card details, banking credentials, or UPI PINs are ever collected.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function StudentRegisterPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-[#556577]">Loading registration...</div>}>
      <RegisterInner />
    </Suspense>
  );
}
