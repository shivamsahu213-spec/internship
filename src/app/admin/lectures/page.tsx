"use client";

import React, { useEffect, useState } from "react";
import { Input, Label } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminLecturesPage() {
  const [lectures, setLectures] = useState<{ id: string; title: string; speaker: string; scheduled_at: string; status: string }[]>([]);
  const [form, setForm] = useState({ title: "", speaker: "", speakerOrg: "", scheduledAt: "", meetingUrl: "" });

  const load = () => fetch("/api/admin/lectures").then((r) => r.json()).then((j) => setLectures(j.lectures ?? []));
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/lectures", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast.success("Lecture scheduled."); setForm({ title: "", speaker: "", speakerOrg: "", scheduledAt: "", meetingUrl: "" }); load(); }
    else toast.error("Failed to schedule lecture.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Operations</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Guest Lectures</h1></div>
      <form onSubmit={create} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="space-y-1"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="space-y-1"><Label>Verified Speaker *</Label><Input required value={form.speaker} onChange={(e) => setForm({ ...form, speaker: e.target.value })} /></div>
        <div className="space-y-1"><Label>Date &amp; Time *</Label><Input required type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Schedule</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {lectures.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No lectures scheduled yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Title</th><th className="p-3">Speaker</th><th className="p-3">Scheduled</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{lectures.map((l) => <tr key={l.id}><td className="p-3 font-medium">{l.title}</td><td className="p-3 text-xs">{l.speaker}</td><td className="p-3 text-xs">{formatDateTime(l.scheduled_at)}</td><td className="p-3"><StatusBadge status={l.status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
