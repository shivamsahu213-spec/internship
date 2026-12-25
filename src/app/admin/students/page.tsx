"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import { StatusBadge } from "@/components/ui/misc";

interface EnrollmentRow {
  id: string;
  enrollment_ref: string;
  enrollment_status: string;
  payment_status: string;
  academic_progress_status: string;
  overall_progress_pct: number;
  attendance_pct: number;
  profiles?: { full_name: string; email: string; department: string };
  programs?: { title: string };
  colleges?: { name: string };
}

export default function AdminStudentsPage() {
  const [rows, setRows] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portal/admin")
      .then((r) => r.json())
      .then(() => fetch("/api/admin/financials"))
      .then(async () => {
        const res = await fetch("/api/portal/partner");
        if (!res.ok) throw new Error("Unable to load student enrollments.");
        const j = await res.json();
        setRows(j.enrollments ?? []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Enrollment Operations</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Students &amp; Enrollments</h1>
        </div>
        <Link href="/admin/students/bulk" className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#10243A] px-3.5 text-xs font-medium text-[#10243A]">
          <Upload className="h-3.5 w-3.5" /> Bulk CSV Import
        </Link>
      </div>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading enrollments from Supabase...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#10243A]">No student enrollments recorded yet.</p>
            <p className="text-xs text-[#556577]">Students will appear here after registering through a college link or via Bulk CSV Import.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Student</th><th className="p-3">Program</th><th className="p-3">Payment</th><th className="p-3">Enrollment</th><th className="p-3">Progress</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><p className="font-medium text-[#10243A]">{r.profiles?.full_name ?? "—"}</p><p className="text-[11px] font-mono text-[#556577]">{r.enrollment_ref}</p></td>
                  <td className="p-3 text-xs">{r.programs?.title ?? "—"}</td>
                  <td className="p-3"><StatusBadge status={r.payment_status} /></td>
                  <td className="p-3"><StatusBadge status={r.enrollment_status} /></td>
                  <td className="p-3 text-xs">{r.overall_progress_pct}% · Att {r.attendance_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
