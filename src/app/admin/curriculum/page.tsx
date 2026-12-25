"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function AdminCurriculumPage() {
  const { state } = useDemoStore();
  const detailed = state.programs.filter((p) => p.hasDetailedCurriculum);
  const [progId, setProgId] = useState(detailed[0]?.id ?? "");
  const program = detailed.find((p) => p.id === progId) ?? detailed[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Six-Month Curriculum Engine</h1>
          <p className="text-sm text-slate-600">Program → Month → Module → Lesson → Assignment → Assessment.</p>
        </div>
        <Select className="w-72" value={progId} onChange={(e) => setProgId(e.target.value)}>
          {detailed.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </Select>
      </div>
      <div className="space-y-3">
        {program.modules.map((m) => (
          <Card key={m.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Month {m.monthNumber}: {m.title}</CardTitle>
                <Badge variant="indigo">{m.lessons.length} Lessons · ~{m.estimatedHours}h</Badge>
              </div>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-1.5">
              <p><strong>Assignment:</strong> {m.assignmentTitle}</p>
              <p><strong>Unlock Rule:</strong> {m.prerequisites.minAssessmentScore ? `Prev module + ≥${m.prerequisites.minAssessmentScore}% score` : "Open immediately"}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {m.lessons.map((l) => <span key={l.id} className="rounded bg-slate-100 px-2 py-0.5">{l.title}</span>)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
