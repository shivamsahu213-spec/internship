"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminPartnershipsPage() {
  const [agreements, setAgreements] = useState<{ id: string; agreement_ref: string; status: string; valid_from: string; valid_until: string; institution_allocation_paise: number; colleges?: { name: string } }[]>([]);
  const [ledger, setLedger] = useState<{ id: string; transaction_ref: string; institution_allocation_paise: number; settlement_status: string; colleges?: { name: string } }[]>([]);
  const [colleges, setColleges] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ collegeId: "", agreementRef: "", validFrom: "", validUntil: "", institutionAllocationPaise: "100000" });

  const load = () => fetch("/api/admin/partnerships").then((r) => r.json()).then((j) => {
    setAgreements(j.agreements ?? []); setLedger(j.ledger ?? []); setColleges(j.colleges ?? []);
  });
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/partnerships", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, institutionAllocationPaise: Number(form.institutionAllocationPaise) }) });
    if (res.ok) { toast.success("MOU agreement saved."); setForm({ collegeId: "", agreementRef: "", validFrom: "", validUntil: "", institutionAllocationPaise: "100000" }); load(); }
    else toast.error("Failed to create agreement.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Governance</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Partnership Agreements &amp; Ledger</h1></div>
      <form onSubmit={create} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="space-y-1"><Label>College *</Label><Select required value={form.collegeId} onChange={(e) => setForm({ ...form, collegeId: e.target.value })}><option value="">Select</option>{colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
        <div className="space-y-1"><Label>MOU Ref *</Label><Input required value={form.agreementRef} onChange={(e) => setForm({ ...form, agreementRef: e.target.value })} placeholder="MOU-2027-01" /></div>
        <div className="space-y-1"><Label>Valid From *</Label><Input required type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} /></div>
        <div className="space-y-1"><Label>Valid Until *</Label><Input required type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Save MOU</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {agreements.length === 0 ? <div className="p-8 text-center text-sm text-[#556577]">No agreements configured yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Ref</th><th className="p-3">College</th><th className="p-3">Allocation</th><th className="p-3">Validity</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{agreements.map((a) => <tr key={a.id}><td className="p-3 font-mono text-xs">{a.agreement_ref}</td><td className="p-3 text-xs">{a.colleges?.name ?? "—"}</td><td className="p-3 text-xs">{formatINRFromPaise(a.institution_allocation_paise)}</td><td className="p-3 text-xs">{a.valid_from} – {a.valid_until}</td><td className="p-3"><StatusBadge status={a.status} /></td></tr>)}</tbody></table>
        )}
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        <div className="px-4 py-3 border-b border-[#DCE2E8] text-sm font-semibold text-[#10243A]">Master Partnership Ledger ({ledger.length})</div>
        {ledger.length === 0 ? <div className="p-8 text-center text-sm text-[#556577]">No ledger entries recorded yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Txn Ref</th><th className="p-3">College</th><th className="p-3">Alloc</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{ledger.map((l) => <tr key={l.id}><td className="p-3 font-mono text-xs">{l.transaction_ref}</td><td className="p-3 text-xs">{l.colleges?.name ?? "—"}</td><td className="p-3 text-xs">{formatINRFromPaise(l.institution_allocation_paise)}</td><td className="p-3"><StatusBadge status={l.settlement_status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
