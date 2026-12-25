"use client";

import React, { useEffect, useState } from "react";
import { Plus, Copy, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Input, Label } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

interface CollegeRow {
  id: string;
  name: string;
  short_name: string;
  code: string;
  city: string;
  state: string;
  status: string;
  approved_allocation_paise: number;
  registration_link_active: boolean;
}

export default function AdminCollegesPage() {
  const [colleges, setColleges] = useState<CollegeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", shortName: "", code: "", city: "", state: "" });

  const load = () => {
    setLoading(true);
    fetch("/api/admin/colleges")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Failed to load colleges");
        setColleges(j.colleges ?? []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/colleges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Could not create college"); return; }
    toast.success(`Created ${j.college.name}. Registration link: /apply?college=${j.college.code}`);
    setForm({ name: "", shortName: "", code: "", city: "", state: "" });
    load();
  };

  const toggleLink = async (col: CollegeRow) => {
    const res = await fetch("/api/admin/colleges", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId: col.id, registrationLinkActive: !col.registration_link_active }),
    });
    if (res.ok) { toast.success("Updated registration link status."); load(); }
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Management</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Colleges &amp; Onboarding Links</h1>
      </div>

      <form onSubmit={handleCreate} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
        <div className="sm:col-span-2 space-y-1"><Label>College Name *</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="space-y-1"><Label>Short *</Label><Input required value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} /></div>
        <div className="space-y-1"><Label>Unique Code *</Label><Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
        <div className="space-y-1"><Label>City / State *</Label><Input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value, state: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> Add College
        </button>
      </form>

      {error && <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}

      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? (
          <div className="p-8 text-sm text-[#556577]">Loading colleges from Supabase...</div>
        ) : colleges.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556577]">No colleges onboarded yet. Add your first institution above.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]">
              <tr><th className="p-3">Institution</th><th className="p-3">Enrollment Link</th><th className="p-3">Allocation</th><th className="p-3">Link Status</th><th className="p-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-[#DCE2E8]">
              {colleges.map((c) => {
                const path = `/apply?college=${c.code}`;
                return (
                  <tr key={c.id}>
                    <td className="p-3"><p className="font-semibold text-[#10243A]">{c.name}</p><p className="text-xs text-[#556577]">{c.city}, {c.state}</p></td>
                    <td className="p-3 font-mono text-xs text-[#137F78] flex items-center gap-1.5">
                      <span>{path}</span>
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(`${origin}${path}`); toast.success("Copied!"); }} className="text-[#556577] hover:text-[#10243A] cursor-pointer"><Copy className="h-3.5 w-3.5" /></button>
                    </td>
                    <td className="p-3 text-xs">{formatINRFromPaise(c.approved_allocation_paise ?? 100000)}</td>
                    <td className="p-3"><StatusBadge status={c.registration_link_active ? "Active" : "Locked"} /></td>
                    <td className="p-3 flex gap-2">
                      <button onClick={() => setQrCode(qrCode === c.code ? null : c.code)} className="h-8 rounded border border-[#DCE2E8] px-2.5 text-xs inline-flex items-center gap-1 cursor-pointer"><QrCode className="h-3.5 w-3.5" /> QR</button>
                      <button onClick={() => toggleLink(c)} className="h-8 rounded border border-[#DCE2E8] px-2.5 text-xs cursor-pointer">{c.registration_link_active ? "Deactivate" : "Activate"}</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {qrCode && (
        <div className="w-fit rounded-lg border border-[#DCE2E8] bg-white p-5 flex items-center gap-5">
          <QRCodeSVG value={`${origin}/apply?college=${qrCode}`} size={120} />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm text-[#10243A]">College Code: {qrCode}</p>
            <p className="font-mono text-[#137F78]">{origin}/apply?college={qrCode}</p>
          </div>
        </div>
      )}
    </div>
  );
}
