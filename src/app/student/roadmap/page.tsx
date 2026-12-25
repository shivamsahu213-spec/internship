"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, CheckCircle2, Clock } from "lucide-react";

interface ModRow { id: string; title: string; locked: boolean; lockReason: string; completed: boolean; }
interface MonthRow { id: string; month_number: number; title: string; theme: string; modules: ModRow[]; }

export default function StudentRoadmapPage() {
  const [activated, setActivated] = useState(true);
  const [months, setMonths] = useState<MonthRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/learning").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setMonths(j.months ?? []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading roadmap...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">Your roadmap unlocks after enrollment activation and offline payment verification.</div>;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Progression Engine</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Six-Month Learning Roadmap</h1></div>
      <ol className="divide-y divide-[#DCE2E8] rounded-lg border border-[#DCE2E8] bg-white">
        {months.length === 0 ? <li className="p-8 text-center text-sm text-[#556577]">No roadmap modules published yet.</li> : months.map((m) => {
          const mod = m.modules[0];
          const locked = mod?.locked ?? false;
          const done = mod?.completed ?? false;
          return (
            <li key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Month {m.month_number}</p>
                <h2 className="text-base font-semibold text-[#10243A]">{m.title}</h2>
                <p className="text-xs text-[#556577]">{m.theme}</p>
                {locked && mod?.lockReason && <p className="text-xs text-amber-800">{mod.lockReason}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs font-medium">
                {done ? <span className="text-[#137F78] inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Completed</span> : locked ? <span className="text-[#556577] inline-flex items-center gap-1"><Lock className="h-4 w-4" /> Locked</span> : <Link href="/student/learning" className="text-[#10243A] underline inline-flex items-center gap-1"><Clock className="h-4 w-4" /> Open</Link>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
