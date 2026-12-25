"use client";

import React from "react";
import { ShieldAlert, Download } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";

export default function PartnerLedgerPage() {
  const { state, activeCollege } = useDemoStore();
  const entries = state.ledger.filter((l) => l.collegeId === activeCollege.id);

  const settled = entries.filter((e) => e.settlementStatus === "Settled").reduce((a, e) => a + e.institutionAllocationPaise, 0);
  const eligible = entries.filter((e) => ["Eligible", "Approved"].includes(e.settlementStatus)).reduce((a, e) => a + e.institutionAllocationPaise, 0);
  const pending = entries.filter((e) => e.settlementStatus === "Pending").reduce((a, e) => a + e.institutionAllocationPaise, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="danger">DEMO LEDGER — NO REAL PAYOUTS</Badge>
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Institutional Partnership Ledger</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Transparent agreement-backed accounting for {activeCollege.agreementRef}. Unpaid & refunded enrollments never count as settled.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            downloadCSV(`${activeCollege.shortName}_partnership_ledger_demo.csv`, entries.map((e) => ({
              TxnRef: e.transactionRef,
              Enrollment: e.enrollmentRef,
              Student: e.studentName,
              Fee: formatINRFromPaise(e.programFeePaise),
              Received: formatINRFromPaise(e.amountReceivedPaise),
              CompanyAlloc: formatINRFromPaise(e.companyAllocationPaise),
              InstitutionAlloc: formatINRFromPaise(e.institutionAllocationPaise),
              Eligibility: e.eligibilityStatus,
              Status: e.settlementStatus,
            })))
          }
        >
          <Download className="h-4 w-4" /> Export Ledger CSV
        </Button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          All monetary figures use exact integer paise in PostgreSQL. Personal faculty referral payouts are strictly prohibited; all allocations map to the approved institutional agreement.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Settled (Simulated)</p><p className="text-2xl font-bold text-emerald-700 mt-1">{formatINRFromPaise(settled)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Eligible / Approved</p><p className="text-2xl font-bold text-indigo-700 mt-1">{formatINRFromPaise(eligible)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Pending Payment Conditions</p><p className="text-2xl font-bold text-amber-700 mt-1">{formatINRFromPaise(pending)}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="p-3">Ref / Txn</th>
                <th className="p-3">Student & Program</th>
                <th className="p-3">Fee / Received</th>
                <th className="p-3">Company</th>
                <th className="p-3">Institution</th>
                <th className="p-3">Eligibility</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="p-3 text-xs font-mono">
                    <p className="text-navy-900 font-semibold">{e.transactionRef}</p>
                    <p className="text-slate-500">{e.enrollmentRef}</p>
                  </td>
                  <td className="p-3 text-xs">
                    <p className="font-semibold text-navy-900">{e.studentName}</p>
                    <p className="text-slate-500">{e.programTitle}</p>
                  </td>
                  <td className="p-3 text-xs">
                    <p>{formatINRFromPaise(e.programFeePaise)}</p>
                    <p className="text-slate-500">Recv: {formatINRFromPaise(e.amountReceivedPaise)}</p>
                  </td>
                  <td className="p-3 text-xs font-medium">{formatINRFromPaise(e.companyAllocationPaise)}</td>
                  <td className="p-3 text-xs font-bold text-indigo-700">{formatINRFromPaise(e.institutionAllocationPaise)}</td>
                  <td className="p-3 text-xs">{e.eligibilityStatus}</td>
                  <td className="p-3"><StatusBadge status={e.settlementStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
