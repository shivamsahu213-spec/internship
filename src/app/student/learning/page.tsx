"use client";

import React, { useEffect, useState } from "react";
import { Lock, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface LessonRow { id: string; title: string; duration_minutes: number; summary: string; content: string; resource_url: string | null; completed: boolean; }
interface ModRow { id: string; title: string; description: string; locked: boolean; lockReason: string; completed: boolean; lessons: LessonRow[]; }
interface MonthRow { id: string; month_number: number; title: string; theme: string; modules: ModRow[]; }

export default function StudentLearningPage() {
  const [activated, setActivated] = useState(true);
  const [lockReason, setLockReason] = useState("");
  const [months, setMonths] = useState<MonthRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/student/learning").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setLockReason(j.lockReason ?? "");
      setMonths(j.months ?? []);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const toggleLesson = async (lessonId: string, completed: boolean) => {
    const res = await fetch("/api/student/learning", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId, completed: !completed }) });
    if (res.ok) { toast.success(!completed ? "Lesson marked complete." : "Lesson unmarked."); load(); }
    else toast.error("Unable to update lesson progress.");
  };

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading lessons...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 flex gap-2"><Lock className="h-5 w-5 shrink-0" /><span>{lockReason}</span></div>;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Learning Workspace</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Lessons &amp; Modules</h1></div>
      {months.length === 0 ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No curriculum modules published for your assigned program version yet.</div> : (
        <div className="space-y-5">
          {months.map((m) => (
            <section key={m.id} className="space-y-3">
              <h2 className="text-base font-semibold text-[#10243A]">Month {m.month_number}: {m.title}</h2>
              {m.modules.map((mod) => (
                <div key={mod.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm text-[#10243A]">{mod.title}</h3>
                    {mod.locked ? <span className="text-xs text-amber-800 inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> Locked</span> : mod.completed ? <span className="text-xs text-[#137F78] inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Completed</span> : null}
                  </div>
                  {mod.locked ? (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-2.5">{mod.lockReason}</p>
                  ) : (
                    <div className="divide-y divide-[#DCE2E8]">
                      {mod.lessons.map((l) => (
                        <div key={l.id} className="py-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-medium text-[#10243A]">{l.title} <span className="text-xs font-normal text-[#556577]">({l.duration_minutes}m)</span></p>
                            <button onClick={() => toggleLesson(l.id, l.completed)} className={`h-8 rounded px-3 text-xs font-medium cursor-pointer ${l.completed ? "bg-[#EDF7F6] text-[#137F78]" : "bg-[#10243A] text-white"}`}>
                              {l.completed ? "Completed" : "Mark Complete"}
                            </button>
                          </div>
                          <p className="text-xs text-[#556577] leading-relaxed">{l.content}</p>
                          {l.resource_url && <a href={l.resource_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-[#137F78] hover:underline">Reference Documentation <ExternalLink className="h-3 w-3" /></a>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
