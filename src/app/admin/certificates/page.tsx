"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState<{ id: string; certificate_code: string; student_name: string; program_title: string; status: string }[]>([]);
  const load = () => fetch("/api/admin/certificates").then((r) => r.json()).then((j) => setCerts(j.certificates ?? []));
  useEffect(() => { load(); }, []);

  const revoke = async (id: string) => {
    const res = await fetch("/api/admin/certificates", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status: "Revoked", revokedReason: "Revoked by administrator" }) });
    if (res.ok) { toast.success("Certificate revoked."); load(); }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Credentials</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Certificate Registry</h1></div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {certs.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No certificates issued yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Code</th><th className="p-3">Recipient</th><th className="p-3">Program</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{certs.map((c) => <tr key={c.id}><td className="p-3 font-mono text-xs">{c.certificate_code}</td><td className="p-3">{c.student_name}</td><td className="p-3 text-xs">{c.program_title}</td><td className="p-3"><StatusBadge status={c.status} /></td><td className="p-3">{c.status === "Valid" && <button onClick={() => revoke(c.id)} className="text-xs text-rose-700 underline cursor-pointer">Revoke</button>}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
