"use client";

import React, { useEffect, useState } from "react";
import { Progress } from "@/components/ui/misc";

export default function StudentAttendancePage() {
  const [data, setData] = useState<{ isActivated: boolean; enrollment: { attendance_pct?: number } | null; lectures: { id: string; title: string; scheduled_at: string; status: string }[] } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/student").then((r) => r.json()).then(setData).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading attendance...</div>;
  const pct = Number(data?.enrollment?.attendance_pct ?? 0);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Attendance</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Attendance Summary</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-2">
        <div className="flex justify-between text-sm font-medium text-[#10243A]"><span>Recorded Attendance</span><span>{pct}%</span></div>
        <Progress value={pct} barClassName="bg-[#137F78]" />
        <p className="text-xs text-[#556577]">Updated directly by authorized mentors when session attendance is recorded.</p>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#10243A] mb-3">Scheduled Sessions</h2>
        {!data?.lectures?.length ? <p className="text-sm text-[#556577]">No sessions have been scheduled yet.</p> : (
          <ul className="divide-y divide-[#DCE2E8] text-sm">{data.lectures.map((l) => <li key={l.id} className="py-2.5 flex justify-between"><span>{l.title}</span><span className="text-xs text-[#556577]">{new Date(l.scheduled_at).toLocaleDateString("en-IN")} · {l.status}</span></li>)}</ul>
        )}
      </div>
    </div>
  );
}
