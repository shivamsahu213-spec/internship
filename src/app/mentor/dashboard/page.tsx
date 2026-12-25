"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, AlertTriangle, Users, Layers } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";

export default function MentorDashboardPage() {
  const { state } = useDemoStore();
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];
  const pendingReviews = state.tasks.filter((t) => ["Submitted", "Under Review"].includes(t.status));
  const atRisk = state.students.filter((s) => s.status === "At Risk");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Mentor Overview · {activeMentor.name}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{activeMentor.title} · Assigned batches & pending task evaluations.</p>
        </div>
        <Link href="/mentor/reviews">
          <Button variant="primary" size="sm">Open Review Queue ({pendingReviews.length}) <ArrowRight className="h-3.5 w-3.5" /></Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><ClipboardCheck className="h-3.5 w-3.5" /> Pending Reviews</p><p className="text-2xl font-bold text-amber-600 mt-1">{pendingReviews.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Active Students</p><p className="text-2xl font-bold text-navy-900 mt-1">{state.students.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> Active Batches</p><p className="text-2xl font-bold text-indigo-700 mt-1">{state.batches.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" /> Needs Support</p><p className="text-2xl font-bold text-rose-600 mt-1">{atRisk.length}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Submission Review Queue</CardTitle>
            <Link href="/mentor/reviews" className="text-xs font-semibold text-indigo-600 hover:underline">Review All</Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {pendingReviews.map((t) => (
              <div key={t.id} className="py-3 flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-indigo-600">{t.key}</span>
                  <p className="text-sm font-semibold text-navy-900">{t.title}</p>
                  <p className="text-xs text-slate-500">By {t.assigneeName}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Students Requiring Assistance</CardTitle>
            <Link href="/mentor/students" className="text-xs font-semibold text-indigo-600 hover:underline">View Roster</Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {atRisk.map((s) => (
              <div key={s.id} className="py-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-navy-900">{s.name}</p>
                  <p className="text-xs text-amber-800">{s.interventionFlag ?? `Attendance ${s.attendancePct}% · Score ${s.avgScorePct}%`}</p>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
