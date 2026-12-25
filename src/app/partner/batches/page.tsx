"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";

export default function PartnerBatchesPage() {
  const [batches, setBatches] = useState<{ id: string; code: string; status: string; current_month: number; start_date: string; end_date: string; programs?: { title: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/partner").then((r) => r.json()).then((j) => setBatches(j.batches ?? [])).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Batches</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading batches...</div> : batches.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No batches assigned to your institution yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Code</th><th className="p-3">Program</th><th className="p-3">Dates</th><th className="p-3">Month</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{batches.map((b) => <tr key={b.id}><td className="p-3 font-mono text-xs">{b.code}</td><td className="p-3 text-xs">{b.programs?.title ?? "—"}</td><td className="p-3 text-xs">{b.start_date} – {b.end_date}</td><td className="p-3 text-xs">M{b.current_month}/6</td><td className="p-3"><StatusBadge status={b.status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
