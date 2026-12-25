"use client";

import React from "react";
import { ScrollText } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export default function AdminAuditLogsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <ScrollText className="h-6 w-6 text-indigo-600" /> Immutable Audit Logs ({state.auditLogs.length})
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">Every assessment, task approval, override, attendance mark, and ledger change is recorded.</p>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Timestamp</th><th className="p-3">Actor & Role</th><th className="p-3">Action</th><th className="p-3">Entity</th><th className="p-3">Details</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.auditLogs.map((a) => (
                <tr key={a.id}>
                  <td className="p-3 text-xs font-mono text-slate-500 whitespace-nowrap">{formatDateTime(a.timestamp)}</td>
                  <td className="p-3 text-xs"><p className="font-semibold text-navy-900">{a.actor}</p><p className="text-slate-500">{a.role}</p></td>
                  <td className="p-3"><Badge variant="indigo" className="font-mono text-[10px]">{a.action}</Badge></td>
                  <td className="p-3 font-mono text-xs">{a.entity}</td>
                  <td className="p-3 text-xs text-slate-600">{a.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
