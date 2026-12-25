"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { toast } from "sonner";

interface MonthRow { id: string; month_number: number; title: string; theme: string; modules: { id: string; title: string; lessons: { id: string; title: string; duration_minutes: number }[] }[]; }

export default function AdminCurriculumPage() {
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([]);
  const [programId, setProgramId] = useState("");
  const [months, setMonths] = useState<MonthRow[]>([]);
  const [lessonForm, setLessonForm] = useState({ moduleId: "", title: "", content: "", resourceUrl: "" });

  useEffect(() => {
    fetch("/api/admin/curriculum").then((r) => r.json()).then((j) => {
      setPrograms(j.programs ?? []);
      if (j.programs?.[0]?.id) setProgramId(j.programs[0].id);
    });
  }, []);

  useEffect(() => {
    if (!programId) return;
    fetch(`/api/admin/curriculum?programId=${programId}`).then((r) => r.json()).then((j) => setMonths(j.months ?? []));
  }, [programId]);

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lessonForm),
    });
    if (res.ok) {
      toast.success("Lesson added to Supabase.");
      setLessonForm({ moduleId: "", title: "", content: "", resourceUrl: "" });
      fetch(`/api/admin/curriculum?programId=${programId}`).then((r) => r.json()).then((j) => setMonths(j.months ?? []));
    } else toast.error("Failed to create lesson.");
  };

  const allMods = months.flatMap((m) => (m.modules ?? []).map((mod) => ({ id: mod.id, label: `M${m.month_number}: ${mod.title}` })));

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Engine</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Curriculum Editor</h1>
        </div>
        <Select value={programId} onChange={(e) => setProgramId(e.target.value)} className="w-72">
          {programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </Select>
      </div>

      {months.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No curriculum version seeded for this program yet.</div>
      ) : (
        <div className="space-y-4">
          {months.map((m) => (
            <div key={m.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Month {m.month_number}</p>
              <h2 className="text-base font-semibold text-[#10243A]">{m.title} — <span className="font-normal text-[#556577]">{m.theme}</span></h2>
              {(m.modules ?? []).map((mod) => (
                <div key={mod.id} className="pt-2 space-y-1">
                  <p className="text-sm font-medium text-[#10243A]">{mod.title}</p>
                  <ul className="pl-4 list-disc text-xs text-[#556577] space-y-0.5">
                    {(mod.lessons ?? []).map((l) => <li key={l.id}>{l.title} ({l.duration_minutes}m)</li>)}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {allMods.length > 0 && (
        <form onSubmit={addLesson} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#10243A]">Add New Lesson</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Module *</Label><Select required value={lessonForm.moduleId} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: e.target.value })}><option value="">Select module</option>{allMods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</Select></div>
            <div className="space-y-1"><Label>Lesson Title *</Label><Input required value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Reference URL</Label><Input value={lessonForm.resourceUrl} onChange={(e) => setLessonForm({ ...lessonForm, resourceUrl: e.target.value })} placeholder="https://..." /></div>
          <div className="space-y-1"><Label>Lesson Content *</Label><Textarea required value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} /></div>
          <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Add Lesson</button>
        </form>
      )}
    </div>
  );
}
