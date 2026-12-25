"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";

export default function StudentTasksPage() {
  const { state, activeStudent } = useDemoStore();
  const tasks = state.tasks.filter((t) => t.assigneeId === activeStudent.id);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Assigned Tasks</h1>
          <p className="text-sm text-slate-600 mt-0.5">Track status, due dates, and mentor feedback across sprints.</p>
        </div>
        <Link href="/student/projects">
          <Button variant="primary" size="sm">Open Board <ArrowRight className="h-3.5 w-3.5" /></Button>
        </Link>
      </div>

      <div className="space-y-3">
        {tasks.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-indigo-600">{t.key}</span>
                  <StatusBadge status={t.status} />
                  <Badge variant="outline">{t.priority}</Badge>
                </div>
                <p className="text-sm font-semibold text-navy-900">{t.title}</p>
                <p className="text-xs text-slate-600">{t.description}</p>
                <p className="text-[11px] text-slate-500">Due {formatDate(t.dueDate)} · Reviewer: {t.reviewerName}</p>
                {t.reviewFeedback && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 mt-1">
                    <strong>Feedback ({t.reviewScore}/100):</strong> {t.reviewFeedback}
                  </p>
                )}
              </div>
              <Link href="/student/projects" className="shrink-0">
                <Button variant="outline" size="sm">Submit / View</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
