"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface ProjRow { id: string; slug: string; name: string; category: string; status: string; is_template?: boolean; }

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<ProjRow[]>([]);
  const [form, setForm] = useState({ slug: "", name: "", category: "", description: "", techStack: "", isTemplate: "true" });

  const load = () => fetch("/api/admin/projects").then((r) => r.json()).then((j) => setProjects(j.projects ?? []));
  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, isTemplate: form.isTemplate === "true", status: form.isTemplate === "true" ? "Upcoming" : "Active" }),
    });
    if (res.ok) { toast.success("Project saved."); setForm({ slug: "", name: "", category: "", description: "", techStack: "", isTemplate: "true" }); load(); }
    else toast.error("Failed to create project.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Sandbox Management</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Projects &amp; Templates</h1>
      </div>
      <form onSubmit={create} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="space-y-1"><Label>Project Name *</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="space-y-1"><Label>Slug *</Label><Input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="sandbox-web-app" /></div>
          <div className="space-y-1"><Label>Category *</Label><Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Web Engineering" /></div>
          <div className="space-y-1"><Label>Type</Label><Select value={form.isTemplate} onChange={(e) => setForm({ ...form, isTemplate: e.target.value })}><option value="true">Template</option><option value="false">Active Project</option></Select></div>
        </div>
        <div className="space-y-1"><Label>Description *</Label><Textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Save Project</button>
      </form>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {projects.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No projects created yet.</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Name</th><th className="p-3">Category</th><th className="p-3">Type</th><th className="p-3">Status</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">{projects.map((p) => <tr key={p.id}><td className="p-3 font-medium">{p.name}</td><td className="p-3 text-xs">{p.category}</td><td className="p-3 text-xs">{p.is_template ? "Template" : "Assigned"}</td><td className="p-3"><StatusBadge status={p.status} /></td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
