"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Award, Users, ArrowRight, ShieldCheck } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

export default function ProgramDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state } = useDemoStore();
  const program = state.programs.find((p) => p.slug === params.slug);

  if (!program) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Program not found</h1>
        <p className="mt-2 text-sm text-slate-600">This program may have been archived or moved.</p>
        <Link href="/programs" className="inline-block mt-4">
          <Button variant="primary">Back to Programs</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Program Catalog
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main column */}
        <div className="lg:col-span-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <StatusBadge status={program.status} />
              <Badge variant={program.isTechnical ? "indigo" : "teal"}>
                {program.isTechnical ? "Technical Track" : "Non-Technical Friendly"}
              </Badge>
              <Badge variant="outline">{program.difficulty}</Badge>
              <Badge variant="secondary">{program.category}</Badge>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-navy-900">{program.title}</h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">{program.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-sm">Learning Objectives</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-600">
                {program.learningObjectives.map((obj) => (
                  <p key={obj} className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </p>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Completion Criteria</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-600">
                {program.completionCriteria.map((c) => (
                  <p key={c} className="flex gap-2">
                    <Award className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </p>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* 6-Month Curriculum */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>6-Month Curriculum Architecture</CardTitle>
                <Badge variant={program.hasDetailedCurriculum ? "success" : "warning"}>
                  {program.hasDetailedCurriculum ? "Detailed Curriculum Seeded" : "Coming Soon"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {program.months.map((m) => {
                const mod = program.modules.find((x) => x.monthNumber === m.monthNumber);
                return (
                  <div key={m.monthNumber} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Month {m.monthNumber}</span>
                        <h3 className="text-sm font-semibold text-navy-900">{m.title}: {m.theme}</h3>
                      </div>
                      {mod && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> ~{mod.estimatedHours} hrs · {mod.lessons.length} lessons
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.outcomes.map((o) => (
                        <span key={o} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">{o}</span>
                      ))}
                    </div>
                    {mod && (
                      <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                        <p><strong>Module:</strong> {mod.title}</p>
                        {mod.assignmentTitle && <p><strong>Assignment:</strong> {mod.assignmentTitle}</p>}
                        {mod.prerequisites.minAssessmentScore && (
                          <p className="text-amber-700">
                            <strong>Unlock Rule:</strong> Requires previous module + {mod.prerequisites.minAssessmentScore}% assessment score
                            {mod.prerequisites.requiresMentorApproval ? " + mentor approval" : ""}.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Skills & Eligibility */}
          <Card>
            <CardContent className="p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-navy-900 mb-2">Tools & Skills Covered</h3>
                <div className="flex flex-wrap gap-2">
                  {[...program.techStack, ...program.skillsAcquired].filter((v, i, a) => a.indexOf(v) === i).map((skill) => (
                    <Badge key={skill} variant="secondary">{skill}</Badge>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-3 border-t border-slate-100 text-sm">
                <div>
                  <h4 className="font-semibold text-navy-900 text-xs uppercase tracking-wider">Eligibility</h4>
                  <p className="mt-1 text-slate-600">{program.eligibility}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-navy-900 text-xs uppercase tracking-wider">Prerequisites</h4>
                  <p className="mt-1 text-slate-600">{program.prerequisites.join(" · ")}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 text-sm">
                <h4 className="font-semibold text-navy-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Mentor Requirements
                </h4>
                <p className="mt-1 text-slate-600">{program.mentorRequirements}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sticky Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 space-y-4">
            <Card className="border-indigo-200 shadow-md">
              <CardContent className="p-5 space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Program Fee (Configurable)</p>
                  <p className="text-3xl font-bold text-navy-900 mt-1">{formatINRFromPaise(program.feePaise)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{program.durationMonths} months · {program.batchAvailability}</p>
                </div>

                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Company Delivery</span>
                    <span className="font-semibold text-slate-900">{formatINRFromPaise(program.companyAllocationPaise)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Approved College MOU</span>
                    <span className="font-semibold text-indigo-700">{formatINRFromPaise(program.institutionAllocationPaise)}</span>
                  </div>
                </div>

                <Link href={`/student/register?program=${program.slug}`} className="block">
                  <Button variant="primary" className="w-full" size="lg">
                    {program.hasDetailedCurriculum ? "Start Demo Enrollment" : "Register Interest"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/college-partnership" className="block">
                  <Button variant="outline" className="w-full">
                    Request for Your College
                  </Button>
                </Link>

                <p className="flex items-start gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
                  Live payment collection is disabled in Demo Mode. No guaranteed job, stipend, or AICTE recognition claims are made.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
