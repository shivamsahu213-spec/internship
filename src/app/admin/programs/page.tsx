"use client";

import React, { useEffect, useState } from "react";
import { Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

interface Readiness {
  ready: boolean;
  blockers: string[];
  checks: {
    hasPublishedVersion: boolean;
    hasActiveLessons: boolean;
    hasOpenBatchWithMentor: boolean;
    hasValidCapacity: boolean;
  };
}
interface ProgRow {
  id: string;
  title: string;
  category: string;
  fee_paise: number;
  status: string;
  readiness?: Readiness;
}

const pill = (ok: boolean, label: string) => (
  <span
    className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium border ${
      ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"
    }`}
  >
    {ok ? "✓" : "×"} {label}
  </span>
);

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<ProgRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastBlockers, setLastBlockers] = useState<{ title: string; blockers: string[] } | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/programs")
      .then((r) => r.json())
      .then((j) => setPrograms(j.programs ?? []))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (p: ProgRow, status: string) => {
    const res = await fetch("/api/admin/programs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, status }),
    });
    const j = await res.json();
    if (res.ok) {
      setLastBlockers(null);
      toast.success(`Status updated to ${status}.`);
      load();
    } else {
      if (Array.isArray(j.blockers) && j.blockers.length > 0) {
        setLastBlockers({ title: p.title, blockers: j.blockers });
      }
      toast.error(j.error || "Failed to update status.");
    }
  };

  const readyCount = programs.filter((p) => p.readiness?.ready).length;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Catalog &amp; Readiness</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Programs ({programs.length})</h1>
          <p className="text-xs text-[#556577]">
            Visibility status is separated from operational readiness. Paid enrollment requires published curriculum, active lessons, mentor-assigned batch, and capacity &gt; 0.
          </p>
        </div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white px-4 py-2 text-xs">
          <strong className="text-[#10243A]">{readyCount} / {programs.length}</strong>{" "}
          <span className="text-[#556577]">operationally ready for paid enrollment</span>
        </div>
      </div>

      {lastBlockers && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-1">
          <p className="font-semibold">Readiness blockers for {lastBlockers.title}:</p>
          <ul className="list-disc pl-5 space-y-0.5">
            {lastBlockers.blockers.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading programs and readiness checks...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Fee</th>
                <th className="p-3">Visibility</th>
                <th className="p-3">Readiness Checks</th>
                <th className="p-3">Change Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {programs.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <div className="font-medium text-[#10243A]">{p.title}</div>
                    <div className="text-[11px] text-[#556577]">{p.category}</div>
                  </td>
                  <td className="p-3 text-xs">{formatINRFromPaise(p.fee_paise)}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3">
                    {p.readiness ? (
                      <div className="space-y-1">
                        <div className="flex flex-wrap gap-1">
                          {pill(p.readiness.checks.hasPublishedVersion, "Published")}
                          {pill(p.readiness.checks.hasActiveLessons, "Lessons")}
                          {pill(p.readiness.checks.hasOpenBatchWithMentor, "Mentor Batch")}
                          {pill(p.readiness.checks.hasValidCapacity, "Capacity")}
                        </div>
                        {!p.readiness.ready && (
                          <div className="text-[10px] text-amber-800">{p.readiness.blockers[0]}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[#556577]">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <Select value={p.status} onChange={(e) => updateStatus(p, e.target.value)} className="h-8 text-xs w-40">
                      <option value="Draft">Draft</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Coming Soon">Coming Soon</option>
                      <option value="Enrollment Open">Enrollment Open</option>
                      <option value="Active">Active</option>
                      <option value="Archived">Archived</option>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
