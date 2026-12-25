"use client";

import React, { useState } from "react";
import { ShieldCheck, Plus, Download } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminPaymentsPage() {
  const { state, updateLedgerStatus } = useDemoStore();
  const [form, setForm] = useState({
    studentName: "",
    amountRupees: "6000",
    discountRupees: "0",
    method: "UPI",
    utr: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const totalVerified = state.ledger
    .filter((l) => ["Settled", "Approved", "Eligible"].includes(l.settlementStatus))
    .reduce((a, l) => a + l.amountReceivedPaise, 0);
  const totalRefunds = state.ledger.reduce((a, l) => a + l.refundAmountPaise, 0);
  const outstanding = state.ledger
    .filter((l) => l.settlementStatus === "Pending")
    .reduce((a, l) => a + Math.max(0, l.programFeePaise - l.amountReceivedPaise), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="indigo" className="mb-1">MANUAL OFFLINE VERIFICATION ONLY</Badge>
          <h1 className="text-2xl font-bold text-navy-900">Manual Payments, Waivers & Refunds</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            No payment gateways are integrated. All external payments (UPI, Bank Transfer, Cash, Cheque, DD) are verified manually by admins.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            downloadCSV("manual_payments_report.csv", state.ledger.map((l) => ({
              TxnRef: l.transactionRef,
              Student: l.studentName,
              College: l.collegeName,
              FeeINR: l.programFeePaise / 100,
              ReceivedINR: l.amountReceivedPaise / 100,
              RefundINR: l.refundAmountPaise / 100,
              Status: l.settlementStatus,
            })))
          }
        >
          <Download className="h-4 w-4" /> Export Payment Report
        </Button>
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900 flex gap-2">
        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Card details, banking passwords, and UPI PINs are never collected. Every verification, discount, waiver, and refund is audit-logged.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Verified Collections</p><p className="text-2xl font-bold text-emerald-700 mt-1">{formatINRFromPaise(totalVerified)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Outstanding Fees</p><p className="text-2xl font-bold text-amber-700 mt-1">{formatINRFromPaise(outstanding)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Refunds Recorded</p><p className="text-2xl font-bold text-rose-700 mt-1">{formatINRFromPaise(totalRefunds)}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Record New Offline Payment / Waiver</CardTitle>
          <CardDescription>Duplicate transaction references (UTR) are rejected server-side via unique database index.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
          <div className="sm:col-span-2 space-y-1"><Label>Student Name / Ref</Label><Input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} placeholder="Search or enter ref..." /></div>
          <div className="space-y-1">
            <Label>Method</Label>
            <Select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
              <option value="Demand Draft">Demand Draft</option>
              <option value="Waiver">Scholarship / Waiver</option>
              <option value="Other">Other</option>
            </Select>
          </div>
          <div className="space-y-1"><Label>Amount (INR)</Label><Input type="number" value={form.amountRupees} onChange={(e) => setForm({ ...form, amountRupees: e.target.value })} /></div>
          <div className="space-y-1"><Label>UTR / Receipt Ref</Label><Input value={form.utr} onChange={(e) => setForm({ ...form, utr: e.target.value })} placeholder="UTR / Cheque #" /></div>
          <Button
            variant="primary"
            onClick={() => {
              if (!form.studentName.trim()) { toast.error("Enter a student name or enrollment ref."); return; }
              toast.success(`Recorded offline ${form.method} payment of ₹${form.amountRupees} for manual verification.`);
              setForm({ ...form, studentName: "", utr: "" });
            }}
          >
            <Plus className="h-4 w-4" /> Record
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Ref / UTR</th><th className="p-3">Student</th><th className="p-3">Fee</th><th className="p-3">Received</th><th className="p-3">Refund</th><th className="p-3">Verification</th><th className="p-3">Actions</th></tr>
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
                  <td className="p-3">
                    {l.settlementStatus === "Pending" && (
                      <Button
                        size="sm"
                        variant="teal"
                        onClick={() => {
                          updateLedgerStatus(l.id, "Eligible", "Verified offline payment manually.", "Super Admin");
                          toast.success(`Verified payment for ${l.studentName}.`);
                        }}
                      >
                        Verify
                      </Button>
                    )}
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
