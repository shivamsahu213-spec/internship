"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

interface LedgerRow {
  id: string;
  transaction_ref: string;
  program_fee_paise: number;
  amount_received_paise: number;
  institution_allocation_paise: number;
  eligibility_status: string;
  settlement_status: string;
}

export default function PartnerLedgerPage() {
  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portal/partner")
      .then((r) => r.json())
      .then((j) => setRows(j.ledger ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Agreement Accounting</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Institutional Partnership Ledger</h1>
        <p className="text-xs text-[#556577]">Records appear only after verified payment and active agreement eligibility. Settlements are performed manually offline.</p>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading ledger...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556577]">No institutional ledger entries recorded yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Ref</th><th className="p-3">Fee</th><th className="p-3">Received</th><th className="p-3">Institution Alloc</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono text-xs">{r.transaction_ref}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(r.program_fee_paise)}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(r.amount_received_paise)}</td>
                  <td className="p-3 text-xs font-semibold text-[#137F78]">{formatINRFromPaise(r.institution_allocation_paise)}</td>
                  <td className="p-3"><StatusBadge status={r.settlement_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
