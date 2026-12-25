"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface BatchRow { id: string; code: string; status: string; start_date: string; end_date: string; capacity: number; current_month: number; programs?: { title: string }; colleges?: { name: string }; profiles?: { full_name: string }; }
interface Opt { id: string; title?: string; name?: string; full_name?: string; code?: string; }

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [programs, setPrograms] = useState<Opt[]>([]);
  const [colleges, setColleges] = useState<Opt[]>([]);
  const [mentors, setMentors] = useState<Opt[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ code: "", programId: "", collegeId: "", mentorId: "", startDate: "", endDate: "", capacity: "60" });

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/batches").then((r) => r.json()),
      fetch("/api/admin/programs").then((r) => r.json()),
      fetch("/api/admin/colleges").then((r) => r.json()),
      fetch("/api/admin/mentors").then((r) => r.json()),
    ]).then(([b, p, c, m]) => {
      setBatches(b.batches ?? []);
      setPrograms(p.programs ?? []);
      setColleges(c.colleges ?? []);
      setMentors(m.mentors ?? []);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, collegeId: form.collegeId || null, mentorId: form.mentorId || null, capacity: Number(form.capacity) }),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Could not create batch."); return; }
    toast.success(`Batch ${j.batch.code} created.`);
    setForm({ code: "", programId: "", collegeId: "", mentorId: "", startDate: "", endDate: "", capacity: "60" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Operations</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Batches</h1>
      </div>
      <form onSubmit={create} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="space-y-1"><Label>Batch Code *</Label><Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="FS-2027-Q1" /></div>
        <div className="space-y-1"><Label>Program *</Label><Select required value={form.programId} onChange={(e) => setForm({ ...form, programId: e.target.value })}><option value="">Select program</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</Select></div>
        <div className="space-y-1"><Label>College (optional)</Label><Select value={form.collegeId} onChange={(e) => setForm({ ...form, collegeId: e.target.value })}><option value="">Open Cohort</option>{colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
        <div className="space-y-1"><Label>Mentor (optional)</Label><Select value={form.mentorId} onChange={(e) => setForm({ ...form, mentorId: e.target.value })}><option value="">Unassigned</option>{mentors.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}</Select></div>
        <div className="space-y-1"><Label>Start Date *</Label><Input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
        <div className="space-y-1"><Label>End Date *</Label><Input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
        <div className="space-y-1"><Label>Capacity</Label><Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Create Batch</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading batches...</div> : batches.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No batches scheduled yet.</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Code</th><th className="p-3">Program</th><th className="p-3">College</th><th className="p-3">Mentor</th><th className="p-3">Dates</th><th className="p-3">Status</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">{batches.map((b) => <tr key={b.id}><td className="p-3 font-mono text-xs font-semibold text-[#137F78]">{b.code}</td><td className="p-3 text-xs">{b.programs?.title ?? "—"}</td><td className="p-3 text-xs">{b.colleges?.name ?? "Open"}</td><td className="p-3 text-xs">{b.profiles?.full_name ?? "Unassigned"}</td><td className="p-3 text-xs">{b.start_date} – {b.end_date}</td><td className="p-3"><StatusBadge status={b.status} /></td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
