"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminStudentsPage() {
  const { state } = useDemoStore();
  const [q, setQ] = useState("");
  const rows = state.students.filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.collegeName.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy-900">All Enrolled Students ({state.students.length})</h1>
        <div className="relative w-72"><Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student or college..." className="pl-9" /></div>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Student</th><th className="p-3">College</th><th className="p-3">Program</th><th className="p-3">Progress</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="p-3"><p className="font-semibold text-navy-900">{s.name}</p><p className="text-[11px] font-mono text-slate-500">{s.enrollmentRef}</p></td>
                  <td className="p-3 text-xs text-slate-600">{s.collegeName}</td>
                  <td className="p-3 text-xs">{s.programTitle}</td>
                  <td className="p-3">{s.overallProgressPct}%</td>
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
