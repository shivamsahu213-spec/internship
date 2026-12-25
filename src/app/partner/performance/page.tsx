"use client";

import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TREND = [
  { month: "Oct", score: 74, attendance: 88 },
  { month: "Nov", score: 78, attendance: 86 },
  { month: "Dec", score: 82, attendance: 89 },
];

export default function PartnerPerformancePage() {
  const { state, activeCollege } = useDemoStore();
  const students = state.students.filter((s) => s.collegeId === activeCollege.id);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Academic Performance Trends</h1>
        <p className="text-sm text-slate-600 mt-0.5">Cohort-level assessment and attendance trajectory (Demo data).</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">Monthly Average Score vs Attendance (%)</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={TREND}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" />
              <YAxis domain={[50, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} name="Avg Score %" />
              <Line type="monotone" dataKey="attendance" stroke="#0d9488" strokeWidth={2.5} name="Attendance %" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Top Performing Interns ({activeCollege.shortName})</CardTitle></CardHeader>
        <CardContent className="divide-y divide-slate-100 text-sm">
          {[...students].sort((a, b) => b.avgScorePct - a.avgScorePct).slice(0, 5).map((s) => (
            <div key={s.id} className="py-2.5 flex justify-between">
              <span><strong>{s.name}</strong> · <span className="text-xs text-slate-500">{s.department}</span></span>
              <span className="font-semibold text-indigo-700">{s.avgScorePct}% score · {s.overallProgressPct}% progress</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
