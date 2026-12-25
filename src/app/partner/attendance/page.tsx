"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Progress, StatusBadge } from "@/components/ui/misc";

export default function PartnerAttendancePage() {
  const { state, activeCollege } = useDemoStore();
  const students = state.students.filter((s) => s.collegeId === activeCollege.id);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Attendance Monitoring</h1>
        <p className="text-sm text-slate-600 mt-0.5">Flags interns below 75% attendance requirement.</p>
      </div>
      <div className="space-y-2.5">
        {students.map((s) => (
          <Card key={s.id}>
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="sm:w-56 shrink-0">
                <p className="text-sm font-semibold text-navy-900">{s.name}</p>
                <p className="text-xs text-slate-500">{s.department} · {s.batchCode}</p>
              </div>
              <div className="flex-1 flex items-center gap-3">
                <Progress value={s.attendancePct} barClassName={s.attendancePct < 75 ? "bg-rose-500" : "bg-teal-600"} />
                <span className="text-xs font-bold w-10 text-right">{s.attendancePct}%</span>
              </div>
              <StatusBadge status={s.attendancePct < 75 ? "At Risk" : "Active"} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
