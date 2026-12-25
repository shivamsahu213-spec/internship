"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { StatusBadge } from "@/components/ui/misc";

interface TaskRow { id: string; task_key: string; title: string; priority: string; status: string; due_date: string | null; projects?: { name: string }; }

export default function StudentProjectsPage() {
  const [activated, setActivated] = useState(true);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/student/tasks").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setTasks(j.tasks ?? []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading project workspace...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 flex gap-2"><Lock className="h-5 w-5 shrink-0" /><span>Supervised sandbox projects unlock after enrollment activation.</span></div>;

  const statuses = ["To Do", "In Progress", "Submitted", "Revision Required", "Approved"];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex items-end justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Sandbox Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assigned Projects &amp; Board</h1></div>
        <Link href="/student/tasks" className="text-xs font-medium text-[#137F78] hover:underline">Submit Deliverables →</Link>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No project tasks have been explicitly assigned to your account yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {statuses.map((st) => {
            const col = tasks.filter((t) => t.status === st);
            return (
              <div key={st} className="rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-3 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-[#10243A]"><span>{st}</span><span>{col.length}</span></div>
                {col.map((t) => (
                  <div key={t.id} className="rounded border border-[#DCE2E8] bg-white p-3 space-y-1">
                    <span className="font-mono text-[11px] text-[#137F78]">{t.task_key}</span>
                    <p className="text-xs font-medium text-[#10243A]">{t.title}</p>
                    <StatusBadge status={t.priority} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
