"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function StudentSupportPage() {
  const [tickets, setTickets] = useState<{ id: string; subject: string; category: string; status: string; message: string; reply: string | null }[]>([]);
  const [form, setForm] = useState({ subject: "", category: "General", message: "" });

  const load = () => fetch("/api/student/support").then((r) => r.json()).then((j) => setTickets(j.tickets ?? []));
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/student/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast.success("Support ticket submitted."); setForm({ subject: "", category: "General", message: "" }); load(); }
    else toast.error("Check ticket fields.");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Help Desk</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Support Tickets</h1></div>
      <form onSubmit={submit} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><div className="sm:col-span-2 space-y-1"><Label>Subject *</Label><Input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div><div className="space-y-1"><Label>Category</Label><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="General">General</option><option value="Technical">Technical</option><option value="Curriculum">Curriculum</option><option value="Attendance">Attendance</option><option value="Certificate">Certificate</option></Select></div></div>
        <div className="space-y-1"><Label>Message *</Label><Textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
        <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Submit Ticket</button>
      </form>
      <div className="space-y-2.5">{tickets.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-8 text-center text-sm text-[#556577]">No tickets opened yet.</div> : tickets.map((t) => <div key={t.id} className="rounded-lg border border-[#DCE2E8] bg-white p-4 space-y-1"><div className="flex justify-between"><p className="font-semibold text-sm text-[#10243A]">{t.subject}</p><StatusBadge status={t.status} /></div><p className="text-xs text-[#556577]">{t.message}</p>{t.reply && <p className="text-xs bg-[#F4F6F8] p-2 rounded mt-1"><strong>Reply:</strong> {t.reply}</p>}</div>)}</div>
    </div>
  );
}
