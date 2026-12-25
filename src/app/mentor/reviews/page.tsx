"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface TaskRow { id: string; task_key: string; title: string; status: string; submission_url: string | null; submission_note: string | null; }

export default function MentorReviewsPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [fbs, setFbs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/portal/mentor").then((r) => r.json()).then((j) => {
      setTasks((j.tasks ?? []).filter((t: TaskRow) => ["Submitted", "Under Review", "Revision Required"].includes(t.status)));
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const decide = async (taskId: string, decision: "Approved" | "Revision Required") => {
    const res = await fetch("/api/mentor/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, decision, score: Number(scores[taskId] ?? 80), feedback: fbs[taskId] ?? "Reviewed by mentor." }),
    });
    if (res.ok) { toast.success(`Marked ${decision}.`); load(); }
    else toast.error("Review failed.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Submission Reviews</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading review queue...</div> : tasks.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No student submissions awaiting review.</div> : (
        <div className="space-y-4">
          {tasks.map((t) => (
            <div key={t.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
              <div className="flex justify-between"><span className="font-mono text-xs text-[#137F78]">{t.task_key}</span><StatusBadge status={t.status} /></div>
              <p className="font-semibold text-[#10243A]">{t.title}</p>
              {t.submission_url && <a href={t.submission_url} target="_blank" rel="noreferrer" className="text-xs text-[#137F78] underline">{t.submission_url}</a>}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1"><Label>Score (0–100)</Label><Input type="number" min={0} max={100} value={scores[t.id] ?? "80"} onChange={(e) => setScores({ ...scores, [t.id]: e.target.value })} /></div>
                <div className="sm:col-span-3 space-y-1"><Label>Feedback</Label><Textarea value={fbs[t.id] ?? ""} onChange={(e) => setFbs({ ...fbs, [t.id]: e.target.value })} /></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => decide(t.id, "Approved")} className="h-9 rounded-md bg-[#137F78] px-4 text-xs font-medium text-white cursor-pointer">Approve</button>
                <button onClick={() => decide(t.id, "Revision Required")} className="h-9 rounded-md border border-[#DCE2E8] px-4 text-xs font-medium text-[#25364A] cursor-pointer">Request Revision</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
