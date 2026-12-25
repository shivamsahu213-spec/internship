"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, Lock, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

interface StudentPortalData {
  profile: { fullName: string; email: string; accountStatus: string };
  application: { application_ref: string; application_status: string; preferred_domain: string; college_code_entered: string | null } | null;
  enrollment: {
    enrollment_ref: string;
    enrollment_status: string;
    payment_status: string;
    academic_progress_status: string;
    fee_paise: number;
    programs?: { title: string; duration_months: number };
    batches?: { code: string; current_month: number } | null;
    colleges?: { name: string } | null;
  } | null;
  isActivated: boolean;
  tasks: { id: string; task_key: string; title: string; status: string; due_date: string }[];
  lectures: { id: string; title: string; speaker: string; scheduled_at: string }[];
  announcements: { id: string; title: string; body: string }[];
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<StudentPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portal/student")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Please sign in.");
        setData(j);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-sm text-[#556577]">Loading your workspace...</div>;
  }

  if (error || !data) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 space-y-2">
        <p className="font-semibold">Unable to load student records</p>
        <p>{error}</p>
        <Link href="/student/login" className="underline text-xs font-medium">Return to Sign In</Link>
      </div>
    );
  }

  const enr = data.enrollment;
  const app = data.application;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Overview</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Welcome, {data.profile.fullName}</h1>
        <p className="text-sm text-[#556577]">{data.profile.email}</p>
      </div>

      {!data.isActivated && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-5 space-y-3 text-amber-950">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-base font-semibold">Pending Enrollment</h2>
              <p className="text-sm text-amber-900">
                Your internship application has been received. Your learning workspace will be activated after enrollment and payment verification.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
            <div className="rounded border border-amber-200 bg-white p-3">
              <p className="text-[#556577]">Account</p>
              <p className="font-semibold text-[#10243A] mt-0.5">{data.profile.accountStatus}</p>
            </div>
            <div className="rounded border border-amber-200 bg-white p-3">
              <p className="text-[#556577]">Application</p>
              <p className="font-semibold text-[#10243A] mt-0.5">{app?.application_status ?? "Pending"}</p>
            </div>
            <div className="rounded border border-amber-200 bg-white p-3">
              <p className="text-[#556577]">Payment</p>
              <p className="font-semibold text-amber-800 mt-0.5">{enr?.payment_status ?? "Pending"}</p>
            </div>
            <div className="rounded border border-amber-200 bg-white p-3">
              <p className="text-[#556577]">Enrollment</p>
              <p className="font-semibold text-[#10243A] mt-0.5">{enr?.enrollment_status ?? "Pending Activation"}</p>
            </div>
          </div>
          <p className="text-xs text-amber-900 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" /> Paid modules, formal assessments, and project assignments remain locked until manual verification is completed.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-1.5">
          <p className="text-xs text-[#556577]">Selected Program</p>
          <p className="text-base font-semibold text-[#10243A]">{enr?.programs?.title ?? app?.preferred_domain ?? "Not assigned"}</p>
          <p className="text-xs text-[#556577]">{enr ? formatINRFromPaise(enr.fee_paise) : "Fee configured upon batch assignment"}</p>
        </div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-1.5">
          <p className="text-xs text-[#556577]">Assigned College &amp; Batch</p>
          <p className="text-base font-semibold text-[#10243A]">{enr?.colleges?.name ?? app?.college_code_entered ?? "Not linked"}</p>
          <p className="text-xs text-[#556577]">{enr?.batches?.code ? `Batch ${enr.batches.code}` : "Batch pending assignment"}</p>
        </div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-1.5">
          <p className="text-xs text-[#556577]">Academic Progress</p>
          <div className="pt-1"><StatusBadge status={enr?.academic_progress_status ?? "Not Started"} /></div>
          <p className="text-xs text-[#556577]">No progress is recorded until activation.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#10243A]">Assigned Project Tasks</h2>
            {data.isActivated && <Link href="/student/projects" className="text-xs text-[#137F78] hover:underline">Open Workspace →</Link>}
          </div>
          {!data.isActivated ? (
            <p className="text-sm text-[#556577] py-4">Project assignments unlock after enrollment activation.</p>
          ) : data.tasks.length === 0 ? (
            <p className="text-sm text-[#556577] py-4">No tasks have been assigned to your account yet.</p>
          ) : (
            <ul className="divide-y divide-[#DCE2E8] text-sm">
              {data.tasks.map((t) => (
                <li key={t.id} className="py-2.5 flex justify-between gap-2">
                  <span><span className="font-mono text-xs text-[#137F78] mr-2">{t.task_key}</span>{t.title}</span>
                  <StatusBadge status={t.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#10243A]">Scheduled Guest Lectures</h2>
          {data.lectures.length === 0 ? (
            <p className="text-sm text-[#556577] py-4">No guest lectures are currently scheduled.</p>
          ) : (
            <ul className="divide-y divide-[#DCE2E8] text-sm">
              {data.lectures.map((l) => (
                <li key={l.id} className="py-2.5">
                  <p className="font-medium text-[#10243A]">{l.title}</p>
                  <p className="text-xs text-[#556577]">{l.speaker} · {new Date(l.scheduled_at).toLocaleDateString("en-IN")}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#137F78] hover:underline">
        Review six-month program curriculum <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
