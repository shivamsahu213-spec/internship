"use client";

import React, { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/utils";

interface AuditRow { id: string; action: string; entity_type: string; entity_id: string | null; actor_role: string | null; created_at: string; }

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portal/admin")
      .then((r) => r.json())
      .then((j) => setLogs(j.auditLogs ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Governance</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Audit Logs</h1>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading audit trail...</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556577]">No audit records logged yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Timestamp</th><th className="p-3">Role</th><th className="p-3">Action</th><th className="p-3">Entity</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8] text-xs">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 font-mono text-[#556577] whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                  <td className="p-3">{l.actor_role ?? "system"}</td>
                  <td className="p-3 font-mono font-semibold text-[#10243A]">{l.action}</td>
                  <td className="p-3">{l.entity_type} {l.entity_id ? `(${l.entity_id})` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
