"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminBatchesPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Batches & Cohorts</h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Batch</th><th className="p-3">Program</th><th className="p-3">College</th><th className="p-3">Mentor</th><th className="p-3">Month</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.batches.map((b) => (
                <tr key={b.id}>
                  <td className="p-3 font-mono text-xs text-indigo-600">{b.code}</td>
                  <td className="p-3 font-medium">{b.programTitle}</td>
                  <td className="p-3 text-xs text-slate-600">{b.collegeName}</td>
                  <td className="p-3 text-xs">{b.mentorName}</td>
                  <td className="p-3 text-xs">M{b.currentMonth}/6</td>
                  <td className="p-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
