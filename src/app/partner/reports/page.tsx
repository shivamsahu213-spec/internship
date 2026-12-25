"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";

export default function PartnerReportsPage() {
  const [data, setData] = useState<{ college: { code: string } | null; enrollments: Record<string, unknown>[]; ledger: { transaction_ref: string; program_fee_paise: number; institution_allocation_paise: number; settlement_status: string }[] } | null>(null);
  useEffect(() => { fetch("/api/portal/partner").then((r) => r.json()).then(setData); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Reports &amp; Exports</h1></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#10243A]">Enrolled Students CSV ({data?.enrollments?.length ?? 0})</h2>
          <button disabled={!data?.enrollments?.length} onClick={() => downloadCSV(`${data?.college?.code ?? "college"}_enrollments.csv`, data?.enrollments ?? [])} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white disabled:opacity-40 cursor-pointer"><Download className="h-3.5 w-3.5" /> Download CSV</button>
        </div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#10243A]">Institutional Ledger CSV ({data?.ledger?.length ?? 0})</h2>
          <button disabled={!data?.ledger?.length} onClick={() => downloadCSV(`${data?.college?.code ?? "college"}_ledger.csv`, (data?.ledger ?? []).map((l) => ({ Ref: l.transaction_ref, Fee: formatINRFromPaise(l.program_fee_paise), Allocation: formatINRFromPaise(l.institution_allocation_paise), Status: l.settlement_status })))} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#10243A] px-4 text-xs font-medium text-[#10243A] disabled:opacity-40 cursor-pointer"><Download className="h-3.5 w-3.5" /> Download CSV</button>
        </div>
      </div>
    </div>
  );
}
