"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export default function MentorAttendancePage() {
  const [students, setStudents] = useState<{ id: string; enrollment_ref: string; attendance_pct: number; profiles?: { full_name: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); fetch("/api/portal/mentor").then((r) => r.json()).then((j) => setStudents(j.students ?? [])).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const mark = async (enrollmentId: string, status: "Present" | "Absent" | "Excused") => {
    const res = await fetch("/api/mentor/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enrollmentId, sessionDate: new Date().toISOString().slice(0, 10), status }) });
    if (res.ok) { toast.success(`Marked ${status}.`); load(); }
    else toast.error("Failed to record attendance.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Record Attendance</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white divide-y divide-[#DCE2E8]">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading roster...</div> : students.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No assigned students yet.</div> : students.map((s) => (
          <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <div><p className="font-medium text-[#10243A]">{s.profiles?.full_name ?? s.enrollment_ref}</p><p className="text-xs text-[#556577]">Current attendance: {s.attendance_pct}%</p></div>
            <div className="flex gap-1.5">
              {(["Present", "Absent", "Excused"] as const).map((st) => (
                <button key={st} onClick={() => mark(s.id, st)} className="h-8 rounded border border-[#DCE2E8] px-3 text-xs hover:bg-[#F4F6F8] cursor-pointer">{st}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
