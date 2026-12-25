"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Progress, StatusBadge } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";

export default function PartnerBatchesPage() {
  const { state, activeCollege } = useDemoStore();
  const batches = state.batches.filter((b) => b.collegeId === activeCollege.id);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Active Batches · {activeCollege.shortName}</h1>
        <p className="text-sm text-slate-600 mt-0.5">Cohort timelines, mentor assignments, and current stage.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {batches.map((b) => (
          <Card key={b.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-600">{b.code}</span>
                <StatusBadge status={b.status} />
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900">{b.programTitle}</h2>
                <p className="text-xs text-slate-500">Mentor: {b.mentorName} · {formatDate(b.startDate)} – {formatDate(b.endDate)}</p>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between"><span>Cohort Progress (Month {b.currentMonth}/6)</span><span>{Math.round((b.currentMonth / 6) * 100)}%</span></div>
                <Progress value={(b.currentMonth / 6) * 100} />
              </div>
              <p className="text-xs text-slate-600">Enrolled: <strong>{b.studentCount}</strong> / {b.capacity} seats</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
