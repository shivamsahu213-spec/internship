"use client";

import React, { useState } from "react";
import { Unlock } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function MentorStudentsPage() {
  const { state, overrideModuleUnlock } = useDemoStore();
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];
  const [targetId, setTargetId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Students & Prerequisite Overrides</h1>
        <p className="text-sm text-slate-600 mt-0.5">Authorized mentors can unlock blocked modules only with a recorded audit reason.</p>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">College / Batch</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Score</th>
                <th className="p-3">Attendance</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.students.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-medium text-navy-900">{s.name}</td>
                  <td className="p-3 text-xs text-slate-600">{s.batchCode} · {s.department}</td>
                  <td className="p-3">{s.overallProgressPct}%</td>
                  <td className="p-3">{s.avgScorePct}%</td>
                  <td className="p-3">{s.attendancePct}%</td>
                  <td className="p-3"><StatusBadge status={s.status} /></td>
                  <td className="p-3">
                    <Button variant="outline" size="sm" onClick={() => setTargetId(s.id)}>
                      <Unlock className="h-3.5 w-3.5" /> Override M3
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {targetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <Card className="w-full max-w-md shadow-xl">
            <CardContent className="p-5 space-y-3">
              <h3 className="text-base font-bold text-navy-900">Record Prerequisite Override</h3>
              <p className="text-xs text-slate-600">This override is permanently recorded in the platform audit trail.</p>
              <div className="space-y-1">
                <Label>Justification Reason *</Label>
                <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., Passed oral remediation check" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setTargetId(null)}>Cancel</Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (!reason.trim()) { toast.error("Reason is mandatory for audit compliance."); return; }
                    const st = state.students.find((x) => x.id === targetId);
                    const prefix = st?.programSlug === "artificial-intelligence" ? "ai" : st?.programSlug === "data-analytics" ? "da" : "fs";
                    overrideModuleUnlock(targetId, `${prefix}-m3`, reason, activeMentor.name);
                    setTargetId(null);
                    setReason("");
                    toast.success("Module overridden with audit trail entry.");
                  }}
                >
                  Confirm Override
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
