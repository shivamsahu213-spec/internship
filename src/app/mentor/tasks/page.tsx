"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";

export default function MentorTasksPage() {
  const [tasks, setTasks] = useState<{ id: string; task_key: string; title: string; priority: string; status: string }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/mentor").then((r) => r.json()).then((j) => setTasks(j.tasks ?? [])).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assigned Tasks</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading tasks...</div> : tasks.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No tasks assigned for your supervision yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Key</th><th className="p-3">Title</th><th className="p-3">Priority</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{tasks.map((t) => <tr key={t.id}><td className="p-3 font-mono text-xs text-[#137F78]">{t.task_key}</td><td className="p-3 font-medium">{t.title}</td><td className="p-3 text-xs">{t.priority}</td><td className="p-3"><StatusBadge status={t.status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
