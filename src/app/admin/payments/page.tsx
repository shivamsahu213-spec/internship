"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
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

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/payments")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Unable to load manual payments.");
        setPayments(j.payments ?? []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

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
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Manual Offline Payments</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Payment Verification Ledger</h1>
        <p className="text-xs text-[#556577] mt-1 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#137F78]" /> No payment gateways are integrated. All external UPI, bank transfer, cash, cheque, and DD payments are verified manually here.
        </p>
      </div>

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
