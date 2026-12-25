"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function MentorAttendancePage() {
  const { state, markAttendance } = useDemoStore();
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];
  const [lectureId, setLectureId] = useState(state.lectures[0]?.id ?? "");
  const lecture = state.lectures.find((l) => l.id === lectureId) ?? state.lectures[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Mark Attendance (Audit Logged)</h1>
          <p className="text-sm text-slate-600 mt-0.5">Every attendance update creates an entry in the immutable audit log.</p>
        </div>
        <Select className="w-72" value={lectureId} onChange={(e) => setLectureId(e.target.value)}>
          {state.lectures.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
        </Select>
      </div>
      {lecture && (
        <Card>
          <CardContent className="divide-y divide-slate-100 p-0">
            {state.students.slice(0, 8).map((s) => {
              const curr = lecture.attendanceRecords[s.id] ?? "Unmarked";
              return (
                <div key={s.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium text-navy-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.batchCode} · Current: <strong>{curr}</strong></p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["Present", "Absent", "Excused"] as const).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={curr === st ? "primary" : "outline"}
                        onClick={() => {
                          markAttendance(lecture.id, s.id, st, activeMentor.name);
                          toast.success(`${s.name} marked ${st} (audited).`);
                        }}
                      >
                        {st}
                      </Button>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
