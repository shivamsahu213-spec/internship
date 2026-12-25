"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminTasksPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">All Project Tasks ({state.tasks.length})</h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Key</th><th className="p-3">Title</th><th className="p-3">Assignee</th><th className="p-3">Reviewer</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.tasks.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-mono text-xs text-indigo-600">{t.key}</td>
                  <td className="p-3 font-medium text-navy-900">{t.title}</td>
                  <td className="p-3 text-xs">{t.assigneeName}</td>
                  <td className="p-3 text-xs">{t.reviewerName}</td>
                  <td className="p-3"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
