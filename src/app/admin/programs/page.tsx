"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

interface ProgramRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_technical: boolean;
  difficulty: string;
  fee_paise: number;
  status: string;
}

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/programs")
      .then((r) => r.json())
      .then((j) => setPrograms(j.programs ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Catalog</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Programs ({programs.length})</h1>
        <p className="text-xs text-[#556577]">Loaded directly from the live Supabase `programs` table.</p>
      </div>

      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading programs...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Level</th><th className="p-3">Fee</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {programs.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-medium text-[#10243A]"><Link href={`/programs/${p.slug}`} className="hover:text-[#137F78]">{p.title}</Link></td>
                  <td className="p-3 text-xs text-[#556577]">{p.category}</td>
                  <td className="p-3 text-xs">{p.difficulty}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(p.fee_paise)}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
