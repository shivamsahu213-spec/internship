"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/misc";

interface PartnerData {
  college: { name: string; code: string; city: string; state: string; status: string } | null;
  enrollments: {
    id: string;
    enrollment_ref: string;
    enrollment_status: string;
    payment_status: string;
    overall_progress_pct: number;
    attendance_pct: number;
    avg_score_pct: number;
    profiles?: { full_name: string; department: string };
    programs?: { title: string };
  }[];
  counts: { registered: number; active: number; pending: number; completed: number; avgScore: number; avgAttendance: number };
}

export default function PartnerDashboardPage() {
  const [data, setData] = useState<PartnerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portal/partner")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Unable to load institutional dashboard.");
        setData(j);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading institutional records...</div>;
  if (error || !data) {
    return <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Overview</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">{data.college?.name ?? "No College Assigned"}</h1>
        {data.college && (
          <p className="text-sm text-[#556577]">
            {data.college.city}, {data.college.state} · Enrollment Code: <span className="font-mono text-[#10243A]">{data.college.code}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          ["Registered", data.counts.registered],
          ["Active", data.counts.active],
          ["Pending", data.counts.pending],
          ["Completed", data.counts.completed],
          ["Avg Score", `${data.counts.avgScore}%`],
          ["Avg Attendance", `${data.counts.avgAttendance}%`],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-lg border border-[#DCE2E8] bg-white p-4">
            <p className="text-xs text-[#556577]">{label}</p>
            <p className="text-2xl font-semibold text-[#10243A] mt-1">{val}</p>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-[#DCE2E8] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DCE2E8] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#10243A]">Enrolled Students</h2>
          {data.college && (
            <Link href="/partner/partnership" className="text-xs font-medium text-[#137F78] hover:underline">
              Enrollment Link &amp; QR →
            </Link>
          )}
        </div>
        {data.enrollments.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#10243A]">No students registered under this institution yet.</p>
            <p className="text-xs text-[#556577]">Share your college-specific enrollment link once your institution record is active.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
                <tr><th className="p-3">Student</th><th className="p-3">Program</th><th className="p-3">Payment</th><th className="p-3">Enrollment</th><th className="p-3">Progress</th></tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2E8]">
                {data.enrollments.map((e) => (
                  <tr key={e.id}>
                    <td className="p-3"><p className="font-medium text-[#10243A]">{e.profiles?.full_name ?? "—"}</p><p className="text-[11px] font-mono text-[#556577]">{e.enrollment_ref}</p></td>
                    <td className="p-3 text-xs">{e.programs?.title ?? "—"}</td>
                    <td className="p-3"><StatusBadge status={e.payment_status} /></td>
                    <td className="p-3"><StatusBadge status={e.enrollment_status} /></td>
                    <td className="p-3 text-xs">{e.overall_progress_pct}% · Att {e.attendance_pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
