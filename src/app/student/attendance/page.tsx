"use client";

import React from "react";
import { CalendarCheck } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, StatusBadge } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";

export default function StudentAttendancePage() {
  const { state, activeStudent } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Attendance Summary</h1>
        <p className="text-sm text-slate-600 mt-0.5">Minimum {state.settings.minAttendanceForCertificate}% attendance is required for certificate eligibility.</p>
      </div>
      <Card>
        <CardContent className="p-5 flex items-center gap-4">
          <span className="h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="h-6 w-6" />
          </span>
          <div className="flex-1 space-y-1.5">
            <div className="flex justify-between text-sm font-semibold">
              <span>Overall Attendance</span>
              <span className="text-teal-700">{activeStudent.attendancePct}%</span>
            </div>
            <Progress value={activeStudent.attendancePct} barClassName="bg-teal-600" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Session History</CardTitle></CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {state.lectures.map((l) => {
            const rec = l.attendanceRecords[activeStudent.id] ?? (l.status === "Completed" ? "Present" : "Pending");
            return (
              <div key={l.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-navy-900">{l.title}</p>
                  <p className="text-xs text-slate-500">{formatDate(l.scheduledAt)} · {l.speaker}</p>
                </div>
                <StatusBadge status={rec === "Present" ? "Completed" : rec === "Absent" ? "At Risk" : "Pending"} />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
