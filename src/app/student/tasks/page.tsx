"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface TaskRow { id: string; task_key: string; title: string; status: string; submission_url: string | null; review_score: number | null; review_feedback: string | null; }

export default function StudentTasksPage() {
  const [activated, setActivated] = useState(true);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/student/tasks").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setTasks(j.tasks ?? []);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const submit = async (taskId: string) => {
    const res = await fetch("/api/student/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId, submissionUrl: urls[taskId] }) });
    if (res.ok) { toast.success("Deliverable submitted for mentor review."); load(); }
    else toast.error("Enter a valid https:// repository or artifact URL.");
  };

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading assignments...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 flex gap-2"><Lock className="h-5 w-5 shrink-0" /><span>Tasks unlock after enrollment activation.</span></div>;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Deliverables</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assigned Tasks</h1></div>
      {tasks.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No project tasks assigned to you yet.</div> : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
              <div className="flex justify-between items-center"><span className="font-mono text-xs text-[#137F78]">{t.task_key}</span><StatusBadge status={t.status} /></div>
              <p className="font-semibold text-sm text-[#10243A]">{t.title}</p>
              {t.review_feedback && <p className="text-xs bg-[#EDF7F6] border border-[#137F78]/30 rounded p-2.5 text-[#10243A]">Mentor ({t.review_score}/100): {t.review_feedback}</p>}
              <div className="flex flex-col sm:flex-row gap-2 items-end">
                <div className="flex-1 w-full space-y-1"><Label>GitHub / Artifact URL</Label><Input value={urls[t.id] ?? t.submission_url ?? ""} onChange={(e) => setUrls({ ...urls, [t.id]: e.target.value })} placeholder="https://github.com/..." /></div>
                <button onClick={() => submit(t.id)} className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Submit</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
