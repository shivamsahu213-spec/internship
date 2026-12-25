"use client";

import React, { useEffect, useState } from "react";

export default function StudentLeaderboardPage() {
  const [data, setData] = useState<{ isActivated: boolean; enrollment: { avg_score_pct?: number; overall_progress_pct?: number } | null } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/student").then((r) => r.json()).then(setData).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Cohort Benchmark</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Leaderboard &amp; Standing</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading standing...</div> : (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-6 space-y-3">
          <p className="text-sm text-[#25364A]">
            {data?.isActivated
              ? `Your current verified metrics: Assessment Average ${data.enrollment?.avg_score_pct ?? 0}% · Progress ${data.enrollment?.overall_progress_pct ?? 0}%.`
              : "Cohort benchmarks activate after your enrollment is verified."}
          </p>
          <p className="text-xs text-[#556577]">For learner privacy, peer names and scores are never displayed until batch visibility is explicitly enabled by an administrator with active cohort data.</p>
        </div>
      )}
    </div>
  );
}
