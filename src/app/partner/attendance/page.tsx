"use client";

import React, { useEffect, useState } from "react";
import { Progress } from "@/components/ui/misc";

export default function PartnerAttendancePage() {
  const [rows, setRows] = useState<{ id: string; attendance_pct: number; profiles?: { full_name: string; department: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/partner").then((r) => r.json()).then((j) => setRows(j.enrollments ?? [])).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Attendance Monitoring</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white divide-y divide-[#DCE2E8]">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading attendance...</div> : rows.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No enrolled student attendance records yet.</div> : rows.map((r) => (
          <div key={r.id} className="p-4 flex items-center gap-4 text-sm">
            <div className="w-52 shrink-0"><p className="font-medium text-[#10243A]">{r.profiles?.full_name ?? "—"}</p><p className="text-xs text-[#556577]">{r.profiles?.department ?? "—"}</p></div>
            <div className="flex-1"><Progress value={Number(r.attendance_pct ?? 0)} barClassName="bg-[#137F78]" /></div>
            <span className="text-xs font-semibold w-12 text-right">{r.attendance_pct ?? 0}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
