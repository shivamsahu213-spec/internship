"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MentorAssessmentsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Assessment Rounds & Rubrics</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.assessments.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between"><Badge variant="indigo">Round {a.roundNumber}</Badge><Badge variant="secondary">{a.type}</Badge></div>
              <h2 className="text-sm font-bold text-navy-900">{a.title}</h2>
              <p className="text-xs text-slate-600">{a.description}</p>
              <p className="text-xs text-slate-500">Pass threshold: <strong>{a.passScorePct}%</strong> · Max attempts: {a.maxAttempts}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
