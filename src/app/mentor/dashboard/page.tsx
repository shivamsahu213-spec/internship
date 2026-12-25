"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";

interface MentorData {
  mentor: { fullName: string };
  batches: { id: string; code: string; status: string; programs?: { title: string } }[];
  students: { id: string; enrollment_ref: string; overall_progress_pct: number; profiles?: { full_name: string } }[];
  tasks: { id: string; task_key: string; title: string; status: string }[];
  pendingReviewsCount: number;
}

export default function MentorDashboardPage() {
  const [data, setData] = useState<MentorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portal/mentor")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Unable to load mentor dashboard.");
        setData(j);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading assigned batches...</div>;
  if (error || !data) return <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Overview</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">{data.mentor.fullName}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Assigned Batches", data.batches.length],
          ["Assigned Students", data.students.length],
          ["Assigned Tasks", data.tasks.length],
          ["Pending Reviews", data.pendingReviewsCount],
        ].map(([l, v]) => (
          <div key={String(l)} className="rounded-lg border border-[#DCE2E8] bg-white p-4">
            <p className="text-xs text-[#556577]">{l}</p>
            <p className="text-2xl font-semibold text-[#10243A] mt-1">{v}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[#DCE2E8] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#10243A] mb-3">Submission Review Queue</h2>
        {data.tasks.length === 0 ? (
          <p className="text-sm text-[#556577] py-4">No tasks have been assigned for your review yet.</p>
        ) : (
          <ul className="divide-y divide-[#DCE2E8] text-sm">
            {data.tasks.map((t) => (
              <li key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                <span><span className="font-mono text-xs text-[#137F78] mr-2">{t.task_key}</span>{t.title}</span>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
