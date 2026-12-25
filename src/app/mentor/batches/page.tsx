"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Progress, StatusBadge } from "@/components/ui/misc";

export default function MentorBatchesPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Assigned Batches</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.batches.map((b) => (
          <Card key={b.id}>
            <CardContent className="p-5 space-y-2.5">
              <div className="flex justify-between items-center"><span className="font-mono text-xs font-bold text-indigo-600">{b.code}</span><StatusBadge status={b.status} /></div>
              <h2 className="text-base font-bold text-navy-900">{b.programTitle}</h2>
              <p className="text-xs text-slate-500">{b.collegeName} · Mentor: {b.mentorName}</p>
              <Progress value={(b.currentMonth / 6) * 100} />
              <p className="text-xs text-slate-600">Month {b.currentMonth}/6 · {b.studentCount} interns</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
