"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<{ id: string; task_key: string; title: string; status: string; priority: string; projects?: { name: string } }[]>([]);
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ taskKey: "", projectId: "", title: "", priority: "Medium", dueDate: "" });

  const load = () => {
    Promise.all([fetch("/api/admin/tasks").then((r) => r.json()), fetch("/api/admin/projects").then((r) => r.json())]).then(([t, p]) => {
      setTasks(t.tasks ?? []);
      setProjects(p.projects ?? []);
    });
  };
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) { toast.success("Task created."); setForm({ taskKey: "", projectId: "", title: "", priority: "Medium", dueDate: "" }); load(); }
    else toast.error("Failed to create task.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Sandbox Management</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Project Tasks</h1></div>
      <form onSubmit={create} className="rounded-lg border border-[#DCE2E8] bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="space-y-1"><Label>Key *</Label><Input required value={form.taskKey} onChange={(e) => setForm({ ...form, taskKey: e.target.value })} placeholder="PRJ-001" /></div>
        <div className="space-y-1"><Label>Project *</Label><Select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}><option value="">Select</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></div>
        <div className="space-y-1 sm:col-span-2"><Label>Title *</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Create Task</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {tasks.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No project tasks recorded yet.</div> : (
          <table className="w-full text-sm"><thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Key</th><th className="p-3">Title</th><th className="p-3">Project</th><th className="p-3">Priority</th><th className="p-3">Status</th></tr></thead>
          <tbody className="divide-y divide-[#DCE2E8]">{tasks.map((t) => <tr key={t.id}><td className="p-3 font-mono text-xs text-[#137F78]">{t.task_key}</td><td className="p-3 font-medium">{t.title}</td><td className="p-3 text-xs">{t.projects?.name ?? "—"}</td><td className="p-3 text-xs">{t.priority}</td><td className="p-3"><StatusBadge status={t.status} /></td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
