"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  GraduationCap,
  Layers,
  MessageSquare,
  Presentation,
  ShieldCheck,
  Sparkles,
  Award,
  ChevronDown,
  Lock,
  Rocket,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useDemoStore } from "@/lib/demo-store";
import { formatINRFromPaise } from "@/lib/utils";

const JOURNEY = [
  { month: "Month 1", title: "Foundation", desc: "Orientation, communication, core fundamentals, Git/tooling, and Round 1 assessment." },
  { month: "Month 2", title: "Specialization", desc: "Domain-specific skills, guided labs, practical assignments, and Round 2 check." },
  { month: "Month 3", title: "Mini Project", desc: "Individual scoped build, documentation, mentor review, and presentation." },
  { month: "Month 4", title: "Industry Onboarding", desc: "CafeQR & CynoStack architecture, Agile sprints, team roles, and readiness sign-off." },
  { month: "Month 5", title: "Live Project Sprints", desc: "Supervised sandbox tasks, QA testing, weekly reviews, and performance feedback." },
  { month: "Month 6", title: "Final Evaluation", desc: "Capstone presentation, portfolio review, mock interviews, and certificate eligibility." },
];

const FAQS = [
  {
    q: "Is CynoStack Campus only for Computer Science students?",
    a: "No. While we offer deep engineering tracks (Full Stack, AI/ML, QA, Salesforce), non-technical tracks such as Data Analytics, Digital Marketing, UI/UX, and Business Ops are built without mandatory coding tests.",
  },
  {
    q: "Do students work on real production customer systems?",
    a: "No. Students train on CafeQR and CynoStack product architectures using isolated sandbox repositories and synthetic datasets. Production credentials and live customer data are never exposed.",
  },
  {
    q: "How does the institutional partnership fee allocation work?",
    a: "Every fee split (default INR 6,000 total: INR 5,000 company allocation + INR 1,000 institution-approved allocation) is configurable by the super admin and recorded transparently against an approved institutional MOU. There are zero personal payouts to individual faculty or officials.",
  },
  {
    q: "Are placements, stipends, or AICTE approval guaranteed?",
    a: "No. CynoStack Campus does not advertise guaranteed employment, guaranteed placements, stipends, or AICTE/university recognition unless formally verified and configured.",
  },
  {
    q: "How do colleges monitor student progress?",
    a: "Authorized principals and faculty coordinators receive a dedicated Partner Portal showing only their college's students, attendance, assessment scores, intervention flags, downloadable reports, and institutional ledger.",
  },
];

export default function HomePage() {
  const { state } = useDemoStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const featuredPrograms = state.programs.filter((p) => p.hasDetailedCurriculum);

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.28),transparent_42%),radial-gradient(circle_at_85%_30%,rgba(20,184,166,0.2),transparent_38%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                Six-Month Industrial Training & Supervised Live-Project Internship
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-5xl leading-[1.12]">
                Bridge the gap between academic learning and{" "}
                <span className="text-teal-300">real-world industry experience.</span>
              </h1>

              <p className="text-base text-slate-300 max-w-2xl leading-relaxed sm:text-lg">
                CynoStack Campus equips technical and non-technical college students with a structured 6-month curriculum, prerequisite-gated assessments, mentor reviews, and supervised sandbox sprints on CafeQR and CynoStack products.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/programs">
                  <Button variant="teal" size="lg">
                    Explore Programs <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/apply">
                  <Button variant="primary" size="lg">
                    Apply for Internship
                  </Button>
                </Link>
                <Link href="/college-partnership">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white"
                  >
                    <Building2 className="h-4 w-4" /> College Partnership
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  {state.settings.defaultDurationMonths}-Month Structured Program
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-400" />
                  Configurable Fee: {formatINRFromPaise(state.settings.defaultFeePaise)}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                  Transparent Institutional Ledger
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700/80 bg-navy-900/90 p-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-700/70 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                      Program Structure Snapshot
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      Sample Fee Allocation (Configurable)
                    </p>
                  </div>
                  <Badge className="bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                    Demo Preview
                  </Badge>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-slate-800/70 px-3.5 py-2.5">
                    <span className="text-slate-300">Total Student Program Fee</span>
                    <span className="font-bold text-white">{formatINRFromPaise(state.settings.defaultFeePaise)}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-700/60 px-3.5 py-2.5">
                    <span className="text-slate-300">Company Delivery Allocation</span>
                    <span className="font-semibold text-teal-300">{formatINRFromPaise(state.settings.companyAllocationPaise)}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-700/60 px-3.5 py-2.5">
                    <span className="text-slate-300">Institution-Approved MOU Allocation</span>
                    <span className="font-semibold text-indigo-300">{formatINRFromPaise(state.settings.institutionAllocationPaise)}</span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-navy-950/70 border border-slate-800 p-3.5 space-y-2 text-xs text-slate-300">
                  <p className="font-semibold text-white flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-teal-400" /> Governance Commitments
                  </p>
                  <p>
                    • Recorded transparently against signed institutional agreements only — zero personal faculty payouts.
                  </p>
                  <p>
                    • Honest outcomes: verifiable skill completion & project portfolios, without guaranteed-job claims.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Domains */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Technology & Business Tracks</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              20 Configurable Domains. 6 Ready to Launch.
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Detailed six-month curricula are seeded for core tracks; additional domains remain configurable as Coming Soon.
            </p>
          </div>
          <Link href="/programs">
            <Button variant="outline" size="sm">
              View All {state.programs.length} Domains <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredPrograms.map((prog) => (
            <Link key={prog.id} href={`/programs/${prog.slug}`} className="group">
              <Card className="h-full transition-all hover:border-indigo-300 hover:shadow-md">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant={prog.isTechnical ? "indigo" : "teal"}>
                      {prog.isTechnical ? "Technical" : "Non-Technical Friendly"}
                    </Badge>
                    <span className="text-xs font-medium text-slate-500">{prog.difficulty}</span>
                  </div>
                  <h3 className="text-base font-semibold text-navy-900 group-hover:text-indigo-600 transition-colors">
                    {prog.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 flex-1 leading-relaxed">
                    {prog.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {prog.techStack.slice(0, 4).map((tech) => (
                      <span key={tech} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-500">{prog.durationMonths} months · {formatINRFromPaise(prog.feePaise)}</span>
                    <span className="text-indigo-600 flex items-center gap-1">
                      Curriculum <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Project Experience */}
      <section className="border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Supervised Live Projects</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Learn inside real product workflows — safely sandboxed.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Interns progress through Agile sprints, Kanban boards, PR submissions, QA validation, and synthetic data reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {state.projects.map((proj) => (
              <Card key={proj.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant="teal">{proj.category}</Badge>
                    <span className="text-xs font-medium text-slate-500">{proj.currentSprint}</span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">{proj.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{proj.description}</p>
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
                    <strong>Sandbox Guardrail:</strong> {proj.sandboxNotice}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {proj.techStack.map((t) => (
                      <span key={t} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {t}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6">
            <Link href="/live-projects">
              <Button variant="outline" size="sm">
                Explore Live Project Experience <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 6-Month Journey */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Progressive Unlocking Engine</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Your Six-Month Industrial Journey
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Each stage unlocks only when configured prerequisites — scores, submissions, attendance, or mentor review — are met.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {JOURNEY.map((step, i) => (
            <div key={step.month} className="rounded-xl border border-slate-200 bg-white p-5 relative">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                  {step.month}
                </span>
                <span className="text-xs font-semibold text-slate-400">0{i + 1}</span>
              </div>
              <h3 className="text-base font-semibold text-navy-900">{step.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Student & College Benefits */}
      <section className="bg-navy-950 text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-navy-900/70 p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <GraduationCap className="h-5 w-5 text-teal-400" />
                <h3 className="text-lg font-bold">Student Outcomes & Support</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" /> Mobile-first LMS with bookmarks, personal notes & module quizzes.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" /> 6 structured assessment rounds (technical coding or non-technical case studies).</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" /> Real sprint deliverables reviewed manually by industry mentors.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" /> Career readiness checklists, mock interviews & QR-verifiable completion certificate.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-navy-900/70 p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <Building2 className="h-5 w-5 text-indigo-400" />
                <h3 className="text-lg font-bold">College & Placement Office Benefits</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" /> Isolated institutional portal strictly scoped to your college&apos;s students.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" /> Unique college code, QR registration link & CSV bulk student onboarding.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" /> Early intervention flags for low attendance or pending assessment retakes.</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" /> Immutable accounting-style institutional partnership ledger & downloadable reports.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Assessment, Cert & Guest Lectures */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[
            { icon: Code2, title: "6 Assessment Rounds", desc: "MCQs, manual code submissions (Judge0-ready), GitHub repos & business cases." },
            { icon: Presentation, title: "Guest Lectures", desc: "Industry speakers, attendance audits, session resources & feedback capture." },
            { icon: MessageSquare, title: "Mentor Reviews", desc: "Rubric-based scoring, revision workflows & prerequisite override audit trails." },
            { icon: Award, title: "Verified Certificates", desc: "Criteria-gated PDF certificates with QR code & public verification lookup." },
          ].map((item) => (
            <Card key={item.title}>
              <CardContent className="p-5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 mb-3">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">Frequently Asked Questions</h2>
            <p className="mt-1 text-sm text-slate-600">Clear answers on structure, governance, and program expectations.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={faq.q} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <button
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-navy-900 cursor-pointer"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-900 p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Ready to bring structured live-project internships to your campus?</h2>
            <p className="mt-2 text-sm text-slate-300">
              Schedule a guided institutional walkthrough or explore our six-month curriculum catalog today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/college-partnership">
              <Button variant="teal" size="lg">
                <Compass className="h-4 w-4" /> Partner With Us
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg" className="border-slate-500 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Briefcase className="h-4 w-4" /> Contact Team
              </Button>
            </Link>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" /> Independent Platform</span>
          <span className="flex items-center gap-1.5"><Rocket className="h-3.5 w-3.5" /> Ready for Supabase + Vercel</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> No Unverified Placement Claims</span>
        </div>
      </section>
    </div>
  );
}
