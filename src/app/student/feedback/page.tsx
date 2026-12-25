"use client";

import React, { useEffect, useState } from "react";

export default function StudentFeedbackPage() {
  const [tasks, setTasks] = useState<{ id: string; task_key: string; title: string; review_score: number | null; review_feedback: string | null }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/student/tasks").then((r) => r.json()).then((j) => setTasks((j.tasks ?? []).filter((t: { review_feedback: string | null }) => Boolean(t.review_feedback)))).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Evaluation History</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Mentor Feedback</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading feedback...</div> : tasks.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No written mentor reviews have been posted on your submissions yet.</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-1.5">
              <div className="flex justify-between text-xs"><span className="font-mono text-[#137F78]">{t.task_key}</span><span className="font-semibold text-[#10243A]">{t.review_score !== null ? `${t.review_score}/100` : "Reviewed"}</span></div>
              <p className="font-semibold text-sm text-[#10243A]">{t.title}</p>
              <p className="text-xs text-[#25364A] leading-relaxed">{t.review_feedback}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
