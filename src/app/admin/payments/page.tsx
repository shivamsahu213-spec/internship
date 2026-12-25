"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

export default function AdminPaymentsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <Badge variant="danger" className="mb-1">LIVE RAZORPAY DISABLED IN DEMO MODE</Badge>
        <h1 className="text-2xl font-bold text-navy-900">Payments, Receipts & Refunds (Simulated)</h1>
      </div>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>Real student fee collection stays disabled until <code>NEXT_PUBLIC_PAYMENTS_ENABLED=true</code> and signed webhook verification is configured in production.</span>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Txn Ref</th><th className="p-3">Student</th><th className="p-3">Fee</th><th className="p-3">Received</th><th className="p-3">Refund</th><th className="p-3">Ledger Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.ledger.map((l) => (
                <tr key={l.id}>
                  <td className="p-3 font-mono text-xs">{l.transactionRef}</td>
                  <td className="p-3 text-xs font-medium">{l.studentName}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(l.programFeePaise)}</td>
                  <td className="p-3 text-xs font-semibold text-emerald-700">{formatINRFromPaise(l.amountReceivedPaise)}</td>
                  <td className="p-3 text-xs text-rose-700">{formatINRFromPaise(l.refundAmountPaise)}</td>
                  <td className="p-3"><StatusBadge status={l.settlementStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
