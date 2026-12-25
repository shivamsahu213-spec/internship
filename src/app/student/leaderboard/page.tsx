"use client";

import React from "react";
import { Trophy } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function StudentLeaderboardPage() {
  const { state, activeStudent } = useDemoStore();
  const ranked = [...state.students]
    .sort((a, b) => (b.overallProgressPct + b.avgScorePct) - (a.overallProgressPct + a.avgScorePct))
    .slice(0, 10);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Cohort Leaderboard (Demo)</h1>
        <p className="text-sm text-slate-600 mt-0.5">Friendly learning benchmark combining progress and average assessment scores.</p>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Intern</th>
                <th className="p-3">Track</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Avg Score</th>
                <th className="p-3">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ranked.map((s, i) => (
                <tr key={s.id} className={s.id === activeStudent.id ? "bg-indigo-50/70 font-medium" : ""}>
                  <td className="p-3">
                    <span className="inline-flex items-center gap-1 font-bold text-navy-900">
                      {i < 3 && <Trophy className="h-3.5 w-3.5 text-amber-500" />} #{i + 1}
                    </span>
                  </td>
                  <td className="p-3">
                    {s.name} {s.id === activeStudent.id && <Badge variant="indigo" className="ml-1">You</Badge>}
                  </td>
                  <td className="p-3 text-xs text-slate-600">{s.programTitle}</td>
                  <td className="p-3">{s.overallProgressPct}%</td>
                  <td className="p-3">{s.avgScorePct}%</td>
                  <td className="p-3">{s.attendancePct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
