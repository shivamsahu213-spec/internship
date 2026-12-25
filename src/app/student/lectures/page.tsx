"use client";

import React, { useEffect, useState } from "react";
import { StatusBadge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/utils";

export default function StudentLecturesPage() {
  const [lectures, setLectures] = useState<{ id: string; title: string; description: string | null; speaker: string; speaker_org: string | null; scheduled_at: string; duration_minutes: number; status: string }[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/student").then((r) => r.json()).then((j) => setLectures(j.lectures ?? [])).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Guest Sessions</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Guest Lectures</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading lectures...</div> : lectures.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No guest lectures are currently scheduled.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lectures.map((l) => (
            <div key={l.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-2">
              <div className="flex justify-between items-center"><span className="text-xs text-[#556577]">{l.duration_minutes} min</span><StatusBadge status={l.status} /></div>
              <h2 className="text-base font-semibold text-[#10243A]">{l.title}</h2>
              <p className="text-xs text-[#137F78] font-medium">{l.speaker}{l.speaker_org ? ` · ${l.speaker_org}` : ""}</p>
              {l.description && <p className="text-xs text-[#556577]">{l.description}</p>}
              <p className="text-xs text-[#25364A]">{formatDateTime(l.scheduled_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
