"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertTriangle, ArrowRight, FileDown, ShieldCheck, Users, Award, CalendarCheck, TrendingUp } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";

export default function PartnerDashboardPage() {
  const { state, activeCollege } = useDemoStore();

  // Strict tenant scoping: only records matching activeCollege.id
  const students = useMemo(
    () => state.students.filter((s) => s.collegeId === activeCollege.id),
    [state.students, activeCollege.id]
  );
  const ledger = useMemo(
    () => state.ledger.filter((l) => l.collegeId === activeCollege.id),
    [state.ledger, activeCollege.id]
  );

  const activeInterns = students.filter((s) => s.status === "Active" || s.status === "At Risk").length;
  const completedCount = students.filter((s) => s.status === "Completed").length;
  const atRisk = students.filter((s) => s.status === "At Risk" || s.attendancePct < 75);
  const avgScore = students.length ? Math.round(students.reduce((a, s) => a + s.avgScorePct, 0) / students.length) : 0;
  const avgAttendance = students.length ? Math.round(students.reduce((a, s) => a + s.attendancePct, 0) / students.length) : 0;
  const completionRate = students.length ? Math.round(((completedCount + students.filter((s) => s.overallProgressPct >= 70).length) / students.length) * 100) : 0;
  const settledAllocPaise = ledger.filter((l) => l.settlementStatus === "Settled").reduce((a, l) => a + l.institutionAllocationPaise, 0);

  const deptChart = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => { counts[s.department] = (counts[s.department] ?? 0) + 1; });
    return Object.entries(counts).map(([dept, count]) => ({ dept, count }));
  }, [students]);

  const progChart = useMemo(() => {
    const counts: Record<string, { program: string; avgScore: number; count: number }> = {};
    students.forEach((s) => {
      const k = s.programTitle.split(" ")[0];
      if (!counts[k]) counts[k] = { program: k, avgScore: 0, count: 0 };
      counts[k].avgScore += s.avgScorePct;
      counts[k].count += 1;
    });
    return Object.values(counts).map((v) => ({ program: v.program, avgScore: Math.round(v.avgScore / v.count) }));
  }, [students]);

  const handleExport = () => {
    downloadCSV(`${activeCollege.shortName}_students_demo_report.csv`, students.map((s) => ({
      EnrollmentRef: s.enrollmentRef,
      Name: s.name,
      Department: s.department,
      Program: s.programTitle,
      Batch: s.batchCode,
      ProgressPct: s.overallProgressPct,
      AvgScorePct: s.avgScorePct,
      AttendancePct: s.attendancePct,
      Status: s.status,
    })));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-950 to-indigo-950 p-5 sm:p-6 text-white flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Badge className="bg-teal-500/20 text-teal-300 border border-teal-400/30">{activeCollege.partnershipStatus}</Badge>
            <span className="text-xs font-mono text-slate-300">{activeCollege.agreementRef}</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Scoped to {activeCollege.shortName} Only
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold">{activeCollege.name}</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            {activeCollege.city}, {activeCollege.state} · Enrollment Code: <strong className="text-white font-mono">{activeCollege.code}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="teal" size="sm" onClick={handleExport}>
            <FileDown className="h-4 w-4" /> Export CSV Report
          </Button>
          <Link href="/partner/partnership">
            <Button variant="outline" size="sm" className="border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white">
              QR Code & MOU
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Enrolled Interns</p><p className="text-2xl font-bold text-navy-900 mt-1">{students.length}</p><p className="text-[11px] text-slate-500">{activeInterns} active · {completedCount} completed</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> Avg Score</p><p className="text-2xl font-bold text-indigo-700 mt-1">{avgScore}%</p><p className="text-[11px] text-slate-500">Across active rounds</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><CalendarCheck className="h-3.5 w-3.5" /> Avg Attendance</p><p className="text-2xl font-bold text-emerald-700 mt-1">{avgAttendance}%</p><p className="text-[11px] text-slate-500">Target ≥ 75%</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><Award className="h-3.5 w-3.5" /> On-Track / Done</p><p className="text-2xl font-bold text-navy-900 mt-1">{completionRate}%</p><p className="text-[11px] text-slate-500">Cert-eligible tracking</p></CardContent></Card>
        <Card className="col-span-2 lg:col-span-1 border-indigo-200 bg-indigo-50/40"><CardContent className="p-4"><p className="text-xs text-indigo-700">Settled MOU Allocation</p><p className="text-2xl font-bold text-indigo-900 mt-1">{formatINRFromPaise(settledAllocPaise)}</p><p className="text-[11px] text-indigo-600">Demo ledger preview</p></CardContent></Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Department-wise Enrollment</CardTitle><CardDescription>Authorized {activeCollege.shortName} students only</CardDescription></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dept" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Average Assessment Score by Program</CardTitle><CardDescription>Live updates when students pass quizzes</CardDescription></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={progChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="program" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="avgScore" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Intervention Flags & Ledger Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6 border-amber-200">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm flex items-center gap-2 text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Students Requiring Intervention ({atRisk.length})
            </CardTitle>
            <Link href="/partner/students" className="text-xs font-semibold text-indigo-600 hover:underline">View All</Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {atRisk.length === 0 ? (
              <p className="text-xs text-slate-500">No students flagged.</p>
            ) : (
              atRisk.map((s) => (
                <div key={s.id} className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{s.name} <span className="text-xs font-normal text-slate-500">({s.department})</span></p>
                    <p className="text-xs text-amber-800 mt-0.5">{s.interventionFlag ?? `Attendance ${s.attendancePct}% · Score ${s.avgScorePct}%`}</p>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm">Institutional Ledger Snapshot (Demo)</CardTitle>
            <Link href="/partner/ledger" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
              Full Ledger <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {ledger.slice(0, 4).map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-navy-900">{l.studentName}</p>
                  <p className="text-slate-500 font-mono">{l.transactionRef}</p>
                </div>
                <div className="text-right flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{formatINRFromPaise(l.institutionAllocationPaise)}</span>
                  <StatusBadge status={l.settlementStatus} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
