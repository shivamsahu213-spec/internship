"use client";

import React, { useEffect, useState } from "react";

export default function MentorAssessmentsPage() {
  const [list, setList] = useState<{ id: string; round_number: number; title: string; assessment_type: string; pass_score_pct: number; programs?: { title: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/admin/assessments").then((r) => r.json()).then((j) => setList(j.assessments ?? [])).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Mentor Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assessment Rounds ({list.length})</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading assessments...</div> : list.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No assessment rounds configured yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Round</th><th className="p-3">Title</th><th className="p-3">Program</th><th className="p-3">Type</th><th className="p-3">Pass %</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{list.map((a) => <tr key={a.id}><td className="p-3 font-semibold text-xs">R{a.round_number}</td><td className="p-3 text-xs font-medium">{a.title}</td><td className="p-3 text-xs">{a.programs?.title ?? "—"}</td><td className="p-3 text-xs">{a.assessment_type}</td><td className="p-3 text-xs">{a.pass_score_pct}%</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
