"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import type { LedgerStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminPartnershipsPage() {
  const { state, updateLedgerStatus } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <Badge variant="danger" className="mb-1">DEMO LEDGER — IMMUTABLE HISTORY</Badge>
        <h1 className="text-2xl font-bold text-navy-900">Institutional Partnership Ledger Governance</h1>
        <p className="text-sm text-slate-600 mt-0.5">Update simulated settlement statuses — every change appends to immutable audit history.</p>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Ref</th><th className="p-3">College & Student</th><th className="p-3">MOU Ref</th><th className="p-3">Institution Alloc</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.ledger.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 font-mono text-xs">{l.transactionRef}</td>
                  <td className="p-3 text-xs"><p className="font-semibold text-navy-900">{l.studentName}</p><p className="text-slate-500">{l.collegeName}</p></td>
                  <td className="p-3 font-mono text-xs">{l.agreementRef}</td>
                  <td className="p-3 font-bold text-indigo-700">{formatINRFromPaise(l.institutionAllocationPaise)}</td>
                  <td className="p-3">
                    <Select
                      className="h-8 text-xs w-36"
                      value={l.settlementStatus}
                      onChange={(e) => {
                        updateLedgerStatus(l.id, e.target.value as LedgerStatus, "Updated via Admin console (Demo).", "Super Admin (Demo)");
                        toast.success(`Updated ${l.transactionRef} to ${e.target.value} (audited).`);
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Eligible">Eligible</option>
                      <option value="Approved">Approved</option>
                      <option value="Settled">Settled</option>
                      <option value="Reversed">Reversed</option>
                      <option value="Disputed">Disputed</option>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
