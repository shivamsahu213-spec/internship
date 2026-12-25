"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";

export default function AdminReportsPage() {
  const [fin, setFin] = useState<{ counts: Record<string, number>; financialsPaise: Record<string, number> } | null>(null);
  useEffect(() => {
    fetch("/api/admin/financials").then((r) => r.json()).then(setFin);
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Reporting</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Financial &amp; Enrollment Reports</h1></div>
        {fin && (
          <button
            onClick={() => downloadCSV("synostack_financial_summary.csv", [{ ...fin.counts, ...Object.fromEntries(Object.entries(fin.financialsPaise).map(([k, v]) => [k, v / 100])) }])}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>
      {!fin ? <div className="text-sm text-[#556577]">Loading verified financial metrics...</div> : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          {Object.entries(fin.financialsPaise).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-[#DCE2E8] bg-white p-4">
              <p className="text-[11px] text-[#556577] break-words">{k.replace(/Paise$/, "").replace(/([A-Z])/g, " $1")}</p>
              <p className="text-lg font-semibold text-[#10243A] mt-1">{formatINRFromPaise(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
