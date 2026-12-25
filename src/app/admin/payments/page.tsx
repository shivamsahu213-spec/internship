"use client";

import React, { useEffect, useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

interface PaymentRow {
  id: string;
  payment_ref: string;
  original_fee_paise: number;
  final_payable_paise: number;
  amount_received_paise: number;
  outstanding_paise: number;
  refunded_amount_paise: number;
  payment_method: string;
  transaction_ref: string | null;
  payment_date: string;
  verification_status: string;
}

interface EnrollmentOption {
  id: string;
  student_id: string;
  college_id: string | null;
  program_id: string | null;
  enrollment_ref: string;
  fee_paise: number;
  payment_status: string;
  enrollment_status: string;
  profiles?: { full_name: string; email: string };
  programs?: { title: string };
}

function inrToPaise(val: string): number {
  const clean = val.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return -1;
  const [rs, ps = ""] = clean.split(".");
  return Number(rs) * 100 + Number(ps.padEnd(2, "0"));
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedEnrId, setSelectedEnrId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [amountInr, setAmountInr] = useState("6000");
  const [discountInr, setDiscountInr] = useState("0");
  const [waiverInr, setWaiverInr] = useState("0");
  const [transactionRef, setTransactionRef] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [adminNotes, setAdminNotes] = useState("");

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/payments").then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Unable to load manual payments.");
        return j.payments ?? [];
      }),
      fetch("/api/admin/enrollments").then(async (r) => {
        const j = await r.json();
        return r.ok ? (j.enrollments ?? []) : [];
      }),
    ])
      .then(([pList, eList]) => {
        setPayments(pList);
        setEnrollments(eList);
        setError(null);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const selectedEnr = enrollments.find((e) => e.id === selectedEnrId) ?? null;

  const handleSelectEnrollment = (id: string) => {
    setSelectedEnrId(id);
    const enr = enrollments.find((e) => e.id === id);
    if (enr) {
      const feeRs = (Number(enr.fee_paise || 600000) / 100).toFixed(0);
      setAmountInr(feeRs);
      setDiscountInr("0");
      setWaiverInr("0");
    }
  };

  const recordPayment = async (autoVerify: boolean) => {
    if (!selectedEnr) { toast.error("Select an enrollment first."); return; }
    const originalFeePaise = Number(selectedEnr.fee_paise || 600000);
    const amountReceivedPaise = inrToPaise(amountInr);
    const discountPaise = inrToPaise(discountInr);
    const waiverPaise = inrToPaise(waiverInr);
    if (amountReceivedPaise < 0 || discountPaise < 0 || waiverPaise < 0) {
      toast.error("Enter valid INR amounts (up to 2 decimal places).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedEnr.student_id,
          enrollmentId: selectedEnr.id,
          collegeId: selectedEnr.college_id,
          programId: selectedEnr.program_id,
          originalFeePaise,
          discountPaise,
          waiverPaise,
          amountReceivedPaise,
          paymentMethod,
          transactionRef: transactionRef.trim() || undefined,
          paymentDate,
          adminNotes: adminNotes.trim() || undefined,
        }),
      });
      const j = await res.json();
      if (!res.ok) { toast.error(j.error || "Could not record payment."); return; }

      if (autoVerify && j.payment?.id) {
        const vRes = await fetch("/api/admin/payments", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentId: j.payment.id,
            verificationStatus: "Verified",
            adminNotes: adminNotes.trim() || "Verified on entry by administrator",
          }),
        });
        const vj = await vRes.json();
        if (!vRes.ok) {
          toast.error(vj.error || "Recorded as Pending, but verification failed.");
        } else {
          toast.success("Payment recorded & verified. You can now activate enrollment.");
        }
      } else {
        toast.success("Manual payment recorded as Pending verification.");
      }

      setShowForm(false);
      setTransactionRef("");
      setAdminNotes("");
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const verify = async (id: string, status: "Verified" | "Rejected") => {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId: id, verificationStatus: status }),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Action failed."); return; }
    toast.success(`Payment marked ${status}.`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Manual Offline Payments</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Payment Verification Ledger</h1>
          <p className="text-xs text-[#556577] mt-1 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#137F78]" /> No payment gateways are integrated. All external UPI, bank transfer, cash, cheque, DD, and waiver records are verified manually here.
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#137F78] px-3.5 text-xs font-medium text-white cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> {showForm ? "Close Form" : "Record Payment / Waiver"}
        </button>
      </div>

      {showForm && (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-4">
          <h2 className="text-sm font-semibold text-[#10243A]">Record External Payment or Fee Waiver</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium text-[#25364A]">Student Enrollment</span>
              <select
                value={selectedEnrId}
                onChange={(e) => handleSelectEnrollment(e.target.value)}
                className="w-full h-9 rounded border border-[#DCE2E8] bg-white px-2.5 text-xs"
              >
                <option value="">Select enrollment...</option>
                {enrollments.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.enrollment_ref} · {e.profiles?.full_name ?? "Student"} ({e.programs?.title ?? "Program"}) — {e.payment_status}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Payment Method</span>
              <select
                value={paymentMethod}
                onChange={(e) => {
                  const m = e.target.value;
                  setPaymentMethod(m);
                  if (m === "Waiver" && selectedEnr) {
                    setAmountInr("0");
                    setWaiverInr((Number(selectedEnr.fee_paise || 600000) / 100).toFixed(0));
                  }
                }}
                className="w-full h-9 rounded border border-[#DCE2E8] bg-white px-2.5 text-xs"
              >
                {["UPI", "Bank Transfer", "Cash", "Cheque", "Demand Draft", "Waiver", "Other"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Amount Received (INR)</span>
              <input value={amountInr} onChange={(e) => setAmountInr(e.target.value)} className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Discount (INR)</span>
              <input value={discountInr} onChange={(e) => setDiscountInr(e.target.value)} className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Waiver (INR)</span>
              <input value={waiverInr} onChange={(e) => setWaiverInr(e.target.value)} className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Transaction Ref / UTR (optional)</span>
              <input value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} placeholder="e.g. UTR4290..." className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Payment Date</span>
              <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#25364A]">Admin Notes</span>
              <input value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Receipt checked offline..." className="w-full h-9 rounded border border-[#DCE2E8] px-2.5 text-xs" />
            </label>
          </div>
          {selectedEnr && (
            <p className="text-[11px] text-[#556577]">
              Program fee on record: <strong className="text-[#10243A]">{formatINRFromPaise(selectedEnr.fee_paise || 600000)}</strong>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              disabled={submitting}
              onClick={() => recordPayment(false)}
              className="h-9 rounded border border-[#10243A] px-3.5 text-xs font-medium text-[#10243A] disabled:opacity-50 cursor-pointer"
            >
              Save as Pending
            </button>
            <button
              disabled={submitting}
              onClick={() => recordPayment(true)}
              className="h-9 rounded bg-[#137F78] px-3.5 text-xs font-medium text-white disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Saving..." : "Record & Verify Immediately"}
            </button>
          </div>
        </div>
      )}

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading payment records...</div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#10243A]">No manual payment records yet.</p>
            <p className="text-xs text-[#556577]">Verified offline payments, waivers, and refunds will appear here as they are recorded.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Ref / UTR</th><th className="p-3">Method</th><th className="p-3">Payable</th><th className="p-3">Received</th><th className="p-3">Outstanding</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-mono text-xs"><p>{p.payment_ref}</p><p className="text-[#556577]">{p.transaction_ref ?? "—"}</p></td>
                  <td className="p-3 text-xs">{p.payment_method}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(p.final_payable_paise)}</td>
                  <td className="p-3 text-xs font-semibold text-[#137F78]">{formatINRFromPaise(p.amount_received_paise)}</td>
                  <td className="p-3 text-xs">{formatINRFromPaise(p.outstanding_paise)}</td>
                  <td className="p-3"><StatusBadge status={p.verification_status} /></td>
                  <td className="p-3 flex gap-1.5">
                    {p.verification_status === "Pending" && (
                      <>
                        <button onClick={() => verify(p.id, "Verified")} className="h-8 rounded bg-[#137F78] px-2.5 text-xs font-medium text-white cursor-pointer">Verify</button>
                        <button onClick={() => verify(p.id, "Rejected")} className="h-8 rounded border border-rose-200 px-2.5 text-xs font-medium text-rose-700 cursor-pointer">Reject</button>
                      </>
                    )}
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
