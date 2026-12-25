"use client";

import React from "react";
import Link from "next/link";
import { Lock, CheckCircle2, Clock, ArrowRight, ShieldAlert } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";

export default function StudentRoadmapPage() {
  const { state, activeStudent } = useDemoStore();
  const program = state.programs.find((p) => p.id === activeStudent.programId) ?? state.programs[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Six-Month Interactive Roadmap</h1>
        <p className="text-sm text-slate-600 mt-1">
          {program.title} · Prerequisite-based unlocking ensures readiness before advancing to live project sprints.
        </p>
      </div>

      <div className="space-y-4">
        {program.months.map((m) => {
          const mod = program.modules.find((x) => x.monthNumber === m.monthNumber);
          const status = mod ? (activeStudent.moduleStatuses[mod.id] ?? "Locked") : "Locked";
          const override = mod ? activeStudent.moduleOverrides[mod.id] : undefined;
          const isLocked = status === "Locked";
          const isDone = status === "Completed";

          return (
            <Card
              key={m.monthNumber}
              className={
                isDone
                  ? "border-emerald-200 bg-emerald-50/20"
                  : isLocked
                  ? "border-slate-200 bg-slate-50/60"
                  : "border-indigo-300 shadow-sm"
              }
            >
              <CardContent className="p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex gap-4 items-start">
                  <div
                    className={`h-11 w-11 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm ${
                      isDone
                        ? "bg-emerald-600 text-white"
                        : isLocked
                        ? "bg-slate-200 text-slate-500"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : isLocked ? <Lock className="h-4 w-4" /> : `M${m.monthNumber}`}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Month {m.monthNumber}
                      </span>
                      <StatusBadge status={status} />
                      {override && <Badge variant="warning">Mentor Override</Badge>}
                    </div>
                    <h2 className="text-base font-bold text-navy-900">
                      {mod?.title ?? `${m.title}: ${m.theme}`}
                    </h2>
                    <p className="text-xs text-slate-600">{mod?.description ?? m.theme}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {m.outcomes.map((o) => (
                        <span key={o} className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] text-slate-600">
                          {o}
                        </span>
                      ))}
                    </div>

                    {isLocked && mod && (
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-2 inline-flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          Locked until previous module is completed
                          {mod.prerequisites.minAssessmentScore ? ` with ≥${mod.prerequisites.minAssessmentScore}% score` : ""}
                          {mod.prerequisites.requiresAssignmentSubmission ? " + assignment submission" : ""}
                          {mod.prerequisites.requiresMentorApproval ? " + mentor approval" : ""}.
                        </span>
                      </p>
                    )}

                    {override && (
                      <p className="text-xs text-slate-600 pt-1">
                        <strong>Override audit:</strong> Unlocked by {override.by} — &ldquo;{override.reason}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex flex-wrap gap-2">
                  {!isLocked && (
                    <Link href="/student/learning">
                      <Button variant={isDone ? "outline" : "primary"} size="sm">
                        {isDone ? "Review Lessons" : "Open Module"} <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                  {m.monthNumber === 2 && status !== "Completed" && (
                    <Link href="/student/assessments">
                      <Button variant="teal" size="sm">
                        <Clock className="h-3.5 w-3.5" /> Pass Quiz to Unlock M3
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
