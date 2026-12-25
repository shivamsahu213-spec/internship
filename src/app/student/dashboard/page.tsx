"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderKanban,
  Lock,
  Play,
  Video,
  UserCheck,
  ShieldAlert,
} from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress, StatusBadge } from "@/components/ui/misc";
import { formatDate, formatINRFromPaise } from "@/lib/utils";

export default function StudentDashboardPage() {
  const { state, activeStudent } = useDemoStore();
  const program = state.programs.find((p) => p.id === activeStudent.programId) ?? state.programs[0];
  const project = state.projects.find((p) => p.id === activeStudent.projectId) ?? state.projects[0];
  const myTasks = state.tasks.filter((t) => t.assigneeId === activeStudent.id);
  const upcomingLectures = state.lectures.filter((l) => l.status === "Scheduled").slice(0, 3);
  const pendingTasks = myTasks.filter((t) => !["Approved", "Completed"].includes(t.status));
  const isPendingActivation = activeStudent.status === "Onboarding" || activeStudent.paymentStatus === "Pending";

  const currentModule =
    program.modules.find((m) => m.monthNumber === activeStudent.currentMonth) ?? program.modules[0];

  return (
    <div className="space-y-6">
      {/* Pending Enrollment Banner (strictly shown when payment/activation is pending) */}
      {isPendingActivation && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3 text-amber-950">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-base font-bold">Pending Enrollment &amp; Payment Verification</h2>
              <p className="text-sm text-amber-900">
                Your internship application has been received. Your learning workspace will be activated after enrollment and payment verification.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-1">
            <div className="rounded-lg bg-white border border-amber-200 p-2.5"><p className="text-slate-500">Application</p><p className="font-semibold text-navy-900">Submitted</p></div>
            <div className="rounded-lg bg-white border border-amber-200 p-2.5"><p className="text-slate-500">Payment</p><p className="font-semibold text-amber-700">{activeStudent.paymentStatus}</p></div>
            <div className="rounded-lg bg-white border border-amber-200 p-2.5"><p className="text-slate-500">Enrollment</p><p className="font-semibold text-sky-700">Pending Activation</p></div>
            <div className="rounded-lg bg-white border border-amber-200 p-2.5"><p className="text-slate-500">Program Fee</p><p className="font-semibold text-navy-900">{formatINRFromPaise(program.feePaise)}</p></div>
          </div>
          <p className="text-xs text-amber-800">
            Paid lessons, assessments, project tasks, and private resources remain locked until verified offline by an authorized administrator. No online payment gateway is used.
          </p>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-indigo-950 p-5 sm:p-6 text-white flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-teal-500/20 text-teal-300 border border-teal-400/30">{activeStudent.batchCode}</Badge>
            <span className="text-xs text-slate-300">{activeStudent.collegeName}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Welcome back, {activeStudent.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-slate-300">
            {activeStudent.programTitle} · {formatDate(activeStudent.startDate)} – {formatDate(activeStudent.endDate)}
          </p>
        </div>
        {!isPendingActivation && (
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/student/learning">
              <Button variant="teal" size="default">
                <Play className="h-4 w-4" /> Continue Learning
              </Button>
            </Link>
            <Link href="/student/assessments">
              <Button variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white">
                Take Round 2 Quiz
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Overall Progress</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{activeStudent.overallProgressPct}%</p>
            <Progress value={activeStudent.overallProgressPct} className="mt-2" barClassName="bg-teal-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Current Stage</p>
            <p className="text-2xl font-bold text-indigo-700 mt-1">Month {activeStudent.currentMonth} / 6</p>
            <p className="text-xs text-slate-500 mt-1">{activeStudent.completedModuleIds.length} modules done</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Assessment Average</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{activeStudent.avgScorePct}%</p>
            <p className="text-xs text-slate-500 mt-1">{Object.keys(activeStudent.assessmentScores).length} attempted</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Attendance</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{activeStudent.attendancePct}%</p>
            <p className="text-xs text-slate-500 mt-1">Min {state.settings.minAttendanceForCertificate}% for cert</p>
          </CardContent>
        </Card>
      </div>

      {/* Interactive 6-Month Strip */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle>6-Month Learning Roadmap</CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">Modules unlock dynamically as prerequisites are satisfied.</p>
          </div>
          <Link href="/student/roadmap" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
            Full Roadmap <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {program.months.map((m) => {
              const mod = program.modules.find((x) => x.monthNumber === m.monthNumber);
              const status = isPendingActivation ? "Locked" : mod ? (activeStudent.moduleStatuses[mod.id] ?? "Locked") : "Locked";
              const isCompleted = status === "Completed";
              const isLocked = status === "Locked";
              return (
                <Link
                  key={m.monthNumber}
                  href="/student/roadmap"
                  className={`rounded-xl border p-3 transition-colors ${
                    isCompleted
                      ? "border-emerald-200 bg-emerald-50/70"
                      : isLocked
                      ? "border-slate-200 bg-slate-50 opacity-80"
                      : "border-indigo-300 bg-indigo-50/70"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-600">M{m.monthNumber}</span>
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : isLocked ? (
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-indigo-600" />
                    )}
                  </div>
                  <p className="text-xs font-semibold text-navy-900 line-clamp-1">{m.title}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{status}</p>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          {currentModule && !isPendingActivation && (
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">Active Module</p>
                  <CardTitle className="mt-0.5">{currentModule.title}</CardTitle>
                </div>
                <StatusBadge status={activeStudent.moduleStatuses[currentModule.id] ?? "In Progress"} />
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-600">{currentModule.description}</p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/student/learning">
                    <Button variant="primary" size="sm">Open Lessons <ArrowRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                  {currentModule.assessmentId && (
                    <Link href="/student/assessments">
                      <Button variant="outline" size="sm">
                        <ClipboardCheck className="h-3.5 w-3.5" /> Module Assessment
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle>Pending Project Tasks ({isPendingActivation ? 0 : pendingTasks.length})</CardTitle>
              <Link href="/student/tasks" className="text-xs font-semibold text-indigo-600 hover:underline">
                View All
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100">
              {isPendingActivation ? (
                <p className="py-4 text-sm text-slate-500">Assigned sandbox tasks unlock after enrollment activation.</p>
              ) : pendingTasks.length === 0 ? (
                <p className="py-4 text-sm text-slate-500">All assigned tasks are approved.</p>
              ) : (
                pendingTasks.slice(0, 4).map((t) => (
                  <div key={t.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-indigo-600">{t.key}</span>
                      <p className="text-sm font-medium text-navy-900 truncate">{t.title}</p>
                      <p className="text-xs text-slate-500">Due {formatDate(t.dueDate)} · {t.priority} Priority</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <FolderKanban className="h-4 w-4 text-teal-600" /> Assigned Sandbox Workspace
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <p className="font-semibold text-navy-900">{project.name}</p>
              <p className="text-xs text-slate-600">{project.currentSprint} · Ends {formatDate(project.sprintEndDate)}</p>
              {!isPendingActivation && (
                <Link href="/student/projects">
                  <Button variant="outline" size="sm" className="w-full mt-1">
                    Open Sprint Board <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Video className="h-4 w-4 text-indigo-600" /> Upcoming Guest Lectures
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingLectures.map((l) => (
                <div key={l.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-navy-900">{l.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {formatDate(l.scheduledAt)} · {l.speaker}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <UserCheck className="h-4 w-4 text-emerald-600" /> Assigned Mentor
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="font-semibold text-navy-900">{activeStudent.mentorName}</p>
              <p className="text-xs text-slate-500">Weekly office hours & PR reviews active inside Mentor portal.</p>
              <Link href="/student/feedback" className="text-xs font-semibold text-indigo-600 hover:underline inline-block pt-1">
                View Mentor Feedback →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
