"use client";

import React, { useEffect, useState } from "react";
import { Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

interface ProgRow { id: string; title: string; category: string; fee_paise: number; status: string; }

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<ProgRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/programs").then((r) => r.json()).then((j) => setPrograms(j.programs ?? [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/programs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) { toast.success(`Status updated to ${status}.`); load(); }
    else toast.error("Failed to update status.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Catalog</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Programs ({programs.length})</h1>
        <p className="text-xs text-[#556577]">Manage live availability status directly in Supabase.</p>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading programs...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Fee</th><th className="p-3">Current</th><th className="p-3">Change Status</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {programs.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-medium text-[#10243A]">{p.title}</td>
                  <td className="p-3 text-xs text-[#556577]">{p.category}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(p.fee_paise)}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3">
                    <Select value={p.status} onChange={(e) => updateStatus(p.id, e.target.value)} className="h-8 text-xs w-40">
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
