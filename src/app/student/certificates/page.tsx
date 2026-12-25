"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/misc";

export default function StudentCertificatesPage() {
  const [certs, setCerts] = useState<{ certificate_code: string; program_title: string; completion_date: string; status: string }[]>([]);
  const [enr, setEnr] = useState<{ enrollment_status?: string; attendance_pct?: number; avg_score_pct?: number } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/portal/student").then((r) => r.json()).then((j) => {
      setCerts(j.certificates ?? []);
      setEnr(j.enrollment ?? null);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Credentials</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Certificates &amp; Eligibility</h1></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Enrollment Status</p><p className="font-semibold text-[#10243A] mt-1">{enr?.enrollment_status ?? "Pending"}</p></div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Attendance</p><p className="font-semibold text-[#10243A] mt-1">{enr?.attendance_pct ?? 0}%</p></div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Assessment Average</p><p className="font-semibold text-[#10243A] mt-1">{enr?.avg_score_pct ?? 0}%</p></div>
      </div>
      {loading ? <div className="text-sm text-[#556577]">Checking issued certificates...</div> : certs.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#10243A]">No certificates issued yet.</p>
          <p className="text-xs text-[#556577]">Certificates are issued only after all program completion criteria are verified. No placeholder certificates are generated.</p>
          <Link href="/verify-certificate" className="text-xs text-[#137F78] underline inline-block pt-1">Open Public Verifier →</Link>
        </div>
      ) : (
        <div className="space-y-3">{certs.map((c) => <div key={c.certificate_code} className="rounded-lg border border-[#DCE2E8] bg-white p-4 flex justify-between items-center"><div><p className="font-semibold text-[#10243A]">{c.program_title}</p><p className="font-mono text-xs text-[#556577]">{c.certificate_code} · {c.completion_date}</p></div><StatusBadge status={c.status} /></div>)}</div>
      )}
    </div>
  );
}
