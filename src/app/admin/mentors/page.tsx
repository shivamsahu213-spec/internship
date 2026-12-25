"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface MentorRow { id: string; full_name: string; email: string; phone: string | null; role_code: string; account_status: string; }

export default function AdminMentorsPage() {
  const [mentors, setMentors] = useState<MentorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", roleCode: "mentor" });

  const load = () => {
    setLoading(true);
    fetch("/api/admin/mentors").then((r) => r.json()).then((j) => setMentors(j.mentors ?? [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/mentors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Invite failed"); return; }
    toast.success("Invitation sent securely via Supabase Auth (zero plaintext passwords).");
    setForm({ fullName: "", email: "", phone: "", roleCode: "mentor" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Operations</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Mentors &amp; Project Managers</h1>
      </div>
      <form onSubmit={invite} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="space-y-1"><Label>Full Name *</Label><Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
        <div className="space-y-1"><Label>Email *</Label><Input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="space-y-1"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="space-y-1"><Label>Role</Label><Select value={form.roleCode} onChange={(e) => setForm({ ...form, roleCode: e.target.value })}><option value="mentor">Mentor</option><option value="project_manager">Project Manager</option></Select></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Send Invite</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading mentors...</div> : mentors.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No mentors appointed yet. Invite practitioners above.</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Account Status</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">{mentors.map((m) => <tr key={m.id}><td className="p-3 font-medium text-[#10243A]">{m.full_name}</td><td className="p-3 text-xs font-mono">{m.email}</td><td className="p-3 text-xs">{m.role_code}</td><td className="p-3"><StatusBadge status={m.account_status} /></td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
