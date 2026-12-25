"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminAssessmentsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Assessment Configuration ({state.assessments.length})</h1>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.assessments.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-4 space-y-1.5">
              <div className="flex justify-between"><Badge variant="indigo">Round {a.roundNumber}</Badge><Badge variant="outline">{a.type}</Badge></div>
              <p className="font-bold text-sm text-navy-900">{a.title}</p>
              <p className="text-xs text-slate-600">{a.programSlug} · Pass: {a.passScorePct}% · {a.isTechnical ? "Technical" : "Non-Technical"}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
