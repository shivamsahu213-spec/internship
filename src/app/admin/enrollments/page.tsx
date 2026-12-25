"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface EnrRow {
  id: string;
  enrollment_ref: string;
  enrollment_status: string;
  payment_status: string;
  academic_progress_status: string;
  profiles?: { full_name: string; email: string };
  programs?: { title: string };
  colleges?: { name: string };
}

export default function AdminEnrollmentsPage() {
  const [rows, setRows] = useState<EnrRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/enrollments").then((r) => r.json()).then((j) => setRows(j.enrollments ?? [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const activate = async (id: string) => {
    const res = await fetch("/api/admin/enrollments/activate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enrollmentId: id }),
    });
    const j = await res.json();
    if (!res.ok) toast.error(j.error || "Activation blocked.");
    else { toast.success("Enrollment activated idempotently."); load(); }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Operations</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Enrollments &amp; Activation</h1>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading enrollments...</div> : rows.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No enrollments recorded yet.</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Ref</th><th className="p-3">Student</th><th className="p-3">Program</th><th className="p-3">Payment</th><th className="p-3">Enrollment</th><th className="p-3">Action</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-mono text-xs">{r.enrollment_ref}</td>
                  <td className="p-3 text-xs">{r.profiles?.full_name ?? "—"}</td>
                  <td className="p-3 text-xs">{r.programs?.title ?? "—"}</td>
                  <td className="p-3"><StatusBadge status={r.payment_status} /></td>
                  <td className="p-3"><StatusBadge status={r.enrollment_status} /></td>
                  <td className="p-3 flex flex-wrap gap-1.5">
                    {r.payment_status !== "Paid" && r.payment_status !== "Waived" && (
                      <Link href="/admin/payments" className="inline-flex h-8 items-center rounded border border-[#10243A] px-2.5 text-xs font-medium text-[#10243A]">
                        Record Payment
                      </Link>
                    )}
                    {r.enrollment_status === "Pending Activation" && (
                      <button onClick={() => activate(r.id)} className="h-8 rounded bg-[#137F78] px-3 text-xs font-medium text-white cursor-pointer">Activate</button>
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
