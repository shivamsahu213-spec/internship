"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";

interface StuRow {
  id: string;
  enrollment_ref: string;
  enrollment_status: string;
  payment_status: string;
  overall_progress_pct: number;
  attendance_pct: number;
  avg_score_pct: number;
  profiles?: { full_name: string; email: string; department: string };
  programs?: { title: string };
}

export default function PartnerStudentsPage() {
  const [rows, setRows] = useState<StuRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portal/partner")
      .then((r) => r.json())
      .then((j) => setRows(j.enrollments ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Roster</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Students ({rows.length})</h1>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading students...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556577]">No students registered under your institution yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Student</th><th className="p-3">Dept</th><th className="p-3">Program</th><th className="p-3">Payment</th><th className="p-3">Enrollment</th><th className="p-3">Progress</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-medium text-[#10243A]">{s.profiles?.full_name ?? "—"}</td>
                  <td className="p-3 text-xs">{s.profiles?.department ?? "—"}</td>
                  <td className="p-3 text-xs">{s.programs?.title ?? "—"}</td>
                  <td className="p-3"><StatusBadge status={s.payment_status} /></td>
                  <td className="p-3"><StatusBadge status={s.enrollment_status} /></td>
                  <td className="p-3 text-xs">{s.overall_progress_pct}% · Score {s.avg_score_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
