"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { toast } from "sonner";

export default function PartnerAnnouncementsPage() {
  const [list, setList] = useState<{ id: string; title: string; body: string }[]>([]);
  const [form, setForm] = useState({ title: "", body: "" });
  const load = () => fetch("/api/partner/announcements").then((r) => r.json()).then((j) => setList(j.announcements ?? []));
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/partner/announcements", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast.success("Notice published."); setForm({ title: "", body: "" }); load(); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Announcements</h1></div>
      <form onSubmit={submit} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
        <div className="space-y-1"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="space-y-1"><Label>Message *</Label><Textarea required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
        <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Post Notice</button>
      </form>
      <div className="space-y-2.5">{list.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-8 text-center text-sm text-[#556577]">No announcements yet.</div> : list.map((a) => <div key={a.id} className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="font-semibold text-sm text-[#10243A]">{a.title}</p><p className="text-xs text-[#556577] mt-1">{a.body}</p></div>)}</div>
    </div>
  );
}
