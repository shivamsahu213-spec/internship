"use client";

import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function PartnerPerformancePage() {
  const [rows, setRows] = useState<{ profiles?: { department: string }; avg_score_pct: number; attendance_pct: number }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/partner").then((r) => r.json()).then((j) => setRows(j.enrollments ?? [])).finally(() => setLoading(false)); }, []);

  const byDept: Record<string, { dept: string; score: number; att: number; count: number }> = {};
  for (const r of rows) {
    const d = r.profiles?.department || "General";
    if (!byDept[d]) byDept[d] = { dept: d, score: 0, att: 0, count: 0 };
    byDept[d].score += Number(r.avg_score_pct ?? 0);
    byDept[d].att += Number(r.attendance_pct ?? 0);
    byDept[d].count += 1;
  }
  const chartData = Object.values(byDept).map((v) => ({ dept: v.dept, avgScore: Math.round(v.score / v.count), avgAttendance: Math.round(v.att / v.count) }));

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Academic Performance</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading performance...</div> : chartData.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">Charts populate automatically from your institution&apos;s verified enrollment records.</div>
      ) : (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#dce2e8" /><XAxis dataKey="dept" /><YAxis domain={[0, 100]} /><Tooltip /><Bar dataKey="avgScore" fill="#10243A" name="Avg Score %" /><Bar dataKey="avgAttendance" fill="#137F78" name="Avg Attendance %" /></BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
