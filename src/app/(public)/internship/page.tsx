"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Calendar, Award, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDemoStore } from "@/lib/demo-store";
import { formatINRFromPaise } from "@/lib/utils";

export default function InternshipPage() {
  const { state } = useDemoStore();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Six-Month Model</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">Industrial Training & Supervised Live-Project Internship</h1>
        <p className="mt-2 text-base text-slate-600 max-w-3xl">
          Designed for engineering, computer applications, science, commerce, and management students seeking structured mentor-guided execution rather than passive video courses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Calendar, label: "Duration", value: `${state.settings.defaultDurationMonths} Months` },
          { icon: Users, label: "Mode", value: "Guided Hybrid / Online" },
          { icon: ShieldCheck, label: "Program Fee", value: formatINRFromPaise(state.settings.defaultFeePaise) },
          { icon: Award, label: "Certification", value: "Criteria-Gated + QR" },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5 flex items-center gap-3">
              <span className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-base font-bold text-navy-900">{item.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-900">Fee Allocation & Transparency</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500">Total Student Program Fee</p>
              <p className="text-2xl font-bold text-navy-900 mt-1">{formatINRFromPaise(state.settings.defaultFeePaise)}</p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
              <p className="text-xs text-teal-800">Company Delivery Allocation</p>
              <p className="text-2xl font-bold text-teal-900 mt-1">{formatINRFromPaise(state.settings.companyAllocationPaise)}</p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
              <p className="text-xs text-indigo-800">Institution-Approved MOU Allocation</p>
              <p className="text-2xl font-bold text-indigo-900 mt-1">{formatINRFromPaise(state.settings.institutionAllocationPaise)}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            All amounts, allocations, durations, and eligibility rules are configurable by the super administrator. Institutional allocations are recorded strictly against signed institutional agreements — no personal payouts to individuals.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-6 space-y-2.5 text-sm text-slate-600">
            <h3 className="text-base font-bold text-navy-900">What Is Included</h3>
            <p className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" /> Structured LMS curriculum with prerequisite unlocking.</p>
            <p className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" /> 6 assessment rounds tailored for technical & non-technical tracks.</p>
            <p className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" /> Supervised sandbox project sprints (Supervised Sandbox).</p>
            <p className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" /> Weekly guest lectures, mentor feedback & attendance tracking.</p>
            <p className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" /> Career readiness checklists, mock interviews & QR certificate.</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 space-y-2.5 text-sm text-slate-600">
            <h3 className="text-base font-bold text-navy-900">Explicit Non-Claims</h3>
            <p>• We do <strong>not</strong> guarantee employment, campus placement, or minimum salary.</p>
            <p>• We do <strong>not</strong> promise stipends on fee-based industrial training cohorts.</p>
            <p>• We do <strong>not</strong> claim AICTE approval, university affiliation, or government endorsement unless formally verified.</p>
            <p>• Students never access production customer databases or live credentials.</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/programs"><Button variant="primary" size="lg">Browse Programs <ArrowRight className="h-4 w-4" /></Button></Link>
        <Link href="/apply"><Button variant="outline" size="lg">Apply for Internship</Button></Link>
      </div>
    </div>
  );
}
