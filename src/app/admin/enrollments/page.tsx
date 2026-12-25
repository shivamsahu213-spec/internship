"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminEnrollmentsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Enrollments Registry</h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Ref</th><th className="p-3">Student</th><th className="p-3">Program</th><th className="p-3">Batch</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.students.map((s) => (
                <tr key={s.id}>
                  <td className="p-3 font-mono text-xs text-indigo-600">{s.enrollmentRef}</td>
                  <td className="p-3 font-medium">{s.name}</td>
                  <td className="p-3 text-xs">{s.programTitle}</td>
                  <td className="p-3 text-xs font-mono">{s.batchCode}</td>
                  <td className="p-3 text-xs">{s.paymentStatus}</td>
                  <td className="p-3"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
