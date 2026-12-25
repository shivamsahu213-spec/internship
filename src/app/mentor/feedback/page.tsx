"use client";

import React, { useEffect, useState } from "react";

export default function MentorFeedbackPage() {
  const [tasks, setTasks] = useState<{ id: string; task_key: string; title: string; review_score: number | null; review_feedback: string | null }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/mentor").then((r) => r.json()).then((j) => setTasks((j.tasks ?? []).filter((t: { review_feedback: string | null }) => Boolean(t.review_feedback)))).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Feedback History</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading...</div> : tasks.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No review feedback recorded yet.</div> : (
        <div className="space-y-3">{tasks.map((t) => <div key={t.id} className="rounded-lg border border-[#DCE2E8] bg-white p-4 space-y-1"><p className="text-sm font-semibold text-[#10243A]">{t.task_key} · {t.title} ({t.review_score}/100)</p><p className="text-xs text-[#556577]">{t.review_feedback}</p></div>)}</div>
      )}
    </div>
  );
}
