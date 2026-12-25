"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";

export default function MentorStudentsPage() {
  const [students, setStudents] = useState<{ id: string; enrollment_ref: string; enrollment_status: string; overall_progress_pct: number; attendance_pct: number; avg_score_pct: number; profiles?: { full_name: string; department: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/mentor").then((r) => r.json()).then((j) => setStudents(j.students ?? [])).finally(() => setLoading(false)); }, []);
  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assigned Students</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading...</div> : students.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No students assigned to your batches yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Student</th><th className="p-3">Progress</th><th className="p-3">Attendance</th><th className="p-3">Score</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{students.map((s) => <tr key={s.id}><td className="p-3 font-medium">{s.profiles?.full_name ?? "—"}</td><td className="p-3 text-xs">{s.overall_progress_pct}%</td><td className="p-3 text-xs">{s.attendance_pct}%</td><td className="p-3 text-xs">{s.avg_score_pct}%</td><td className="p-3"><StatusBadge status={s.enrollment_status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
