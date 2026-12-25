"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminMentorsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Mentors & Trainers ({state.mentors.length})</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.mentors.map((m) => (
          <Card key={m.id}>
            <CardContent className="p-5 space-y-2.5">
              <div className="flex justify-between items-start">
                <div><h2 className="font-bold text-navy-900">{m.name}</h2><p className="text-xs text-indigo-600">{m.title} · {m.experienceYears} yrs</p></div>
                <StatusBadge status={m.status} />
              </div>
              <p className="text-xs text-slate-600">{m.bio}</p>
              <div className="flex flex-wrap gap-1.5">{m.specialization.map((sp) => <Badge key={sp} variant="secondary">{sp}</Badge>)}</div>
              <p className="text-[11px] text-slate-500">Batches: {m.assignedBatchIds.length} · Projects: {m.assignedProjectIds.length}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
