"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { EditorialImage } from "@/components/ui/editorial-image";
import { formatINRFromPaise } from "@/lib/utils";

interface PublicProgram {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_technical: boolean;
  short_description: string;
  difficulty: string;
  duration_months: number;
  fee_paise: number;
  status: string;
}

const CATEGORIES = [
  "All",
  "Engineering & Technology",
  "AI & Data",
  "Data & Analytics",
  "Software Development",
  "Cloud & Security",
  "Business & Management",
];

const TIMELINE = [
  { month: "Month 01", title: "Foundations & Tooling", detail: "Orientation, workplace communication, core technical or analytical fundamentals, and Round 1 assessment." },
  { month: "Month 02", title: "Domain Specialization", detail: "Structured weekly modules, guided practical exercises, and Round 2 implementation review." },
  { month: "Month 03", title: "Individual Mini Project", detail: "Independent scoping, documentation, debugging, and Round 3–4 engineering or case evaluation." },
  { month: "Month 04", title: "Sandbox Onboarding", detail: "Architecture walkthrough, sprint planning, ethics, and readiness sign-off before team assignments." },
  { month: "Month 05", title: "Supervised Project Work", detail: "Assigned sandbox tasks, review feedback cycles, regression testing, and Round 5 mentor evaluation." },
  { month: "Month 06", title: "Technical Evaluation & Viva", detail: "Final capstone presentation, live code or case walkthrough, portfolio guidance, and eligibility review." },
];

const FAQS = [
  {
    q: "Who is eligible to apply?",
    a: "Undergraduate and postgraduate students across engineering, computer applications, science, commerce, and management streams. Technical tracks list their specific prerequisites on each program page.",
  },
  {
    q: "How long are the internship programs?",
    a: "Standard industrial training programs run for six months (24 structured weeks), progressing through foundational coursework, mini projects, and supervised project assignments.",
  },
  {
    q: "How are fees collected and verified?",
    a: "SynoStack Campus does not use online payment gateways. Fees are collected externally via approved offline methods (UPI, bank transfer, cash, cheque, or demand draft) and verified manually by authorized administrators before learning access is activated.",
  },
  {
    q: "When do students receive access to learning modules?",
    a: "Newly registered students initially see a pending enrollment dashboard. Paid curriculum, formal assessments, and assigned projects unlock only after administrative verification and batch activation.",
  },
  {
    q: "Are placements, stipends, or accreditation guaranteed?",
    a: "No. SynoStack Campus does not guarantee employment, placements, stipends, AICTE approval, or university recognition unless explicitly verified and configured.",
  },
  {
    q: "How can colleges participate?",
    a: "Academic institutions can request a partnership discussion through the College Partnerships page. Approved institutions receive batch coordination, student progress reporting, unique enrollment links, and attendance monitoring scoped strictly to their own institution.",
  },
];

export default function HomePage() {
  const [programs, setPrograms] = useState<PublicProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch("/api/public/programs")
      .then((r) => r.json())
      .then((j) => setPrograms(Array.isArray(j.programs) ? j.programs : []))
      .catch(() => setPrograms([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    category === "All"
      ? programs.slice(0, 6)
      : programs.filter((p) => p.category === category).slice(0, 6);

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-[#DCE2E8] bg-[#F4F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="h-0.5 w-10 bg-[#137F78]" />
              <h1 className="text-3xl font-semibold tracking-tight text-[#10243A] sm:text-5xl leading-[1.12]">
                Your classroom is just the beginning.
              </h1>
              <p className="text-base sm:text-lg text-[#25364A] leading-relaxed max-w-xl">
                Develop practical skills through structured technical training, assessments and supervised industry projects.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/programs"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#10243A] px-6 text-sm font-medium text-white hover:bg-[#16304C] transition-colors"
                >
                  Explore Programs <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/college-partnership"
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-[#10243A]/20 bg-white px-6 text-sm font-medium text-[#10243A] hover:bg-slate-50 transition-colors"
                >
                  College Partnerships
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <EditorialImage
                src="/images/home/hero-learning-studio.webp"
                alt="Illustrative technology learning environment"
                label="SynoStack Campus · Structured Industrial Training"
                aspectClass="aspect-[16/10]"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Program Discovery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[#DCE2E8] pb-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Program Catalog</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#10243A] sm:text-3xl">
              Curated six-month training tracks
            </h2>
          </div>
          <Link href="/programs" className="text-sm font-medium text-[#137F78] hover:underline inline-flex items-center gap-1">
            View full catalog ({programs.length || 20}) <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 py-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "bg-[#10243A] text-white"
                  : "border border-[#DCE2E8] bg-white text-[#25364A] hover:bg-[#F4F6F8]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-lg border border-[#DCE2E8] bg-[#F4F6F8]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-10 text-center text-sm text-[#556577]">
            No published programs found in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((prog) => (
              <Link
                key={prog.id}
                href={`/programs/${prog.slug}`}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#DCE2E8] bg-white hover:border-[#10243A]/40 transition-colors"
              >
                <EditorialImage
                  src={`/images/programs/${prog.slug}.webp`}
                  alt={prog.title}
                  label={prog.category}
                  aspectClass="aspect-[16/9]"
                  className="rounded-none border-0 border-b border-[#DCE2E8]"
                />
                <div className="flex flex-1 flex-col p-5 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#556577]">
                    <span>{prog.status}</span>
                    <span>{prog.difficulty}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#10243A] group-hover:text-[#137F78] transition-colors">
                    {prog.title}
                  </h3>
                  <p className="text-sm text-[#556577] line-clamp-2 flex-1">{prog.short_description}</p>
                  <div className="pt-3 border-t border-[#DCE2E8] flex items-center justify-between text-xs text-[#25364A]">
                    <span>{prog.duration_months} months · {formatINRFromPaise(prog.fee_paise)}</span>
                    <span className="font-medium text-[#137F78]">Details →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Internship Experience */}
      <section className="border-y border-[#DCE2E8] bg-[#F4F6F8] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <EditorialImage
              src="/images/home/supervised-mentorship.webp"
              alt="Illustrative mentored internship workspace"
              label="Mentored Review & Technical Feedback"
              aspectClass="aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Internship Experience</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#10243A] sm:text-3xl">
                Built around evaluation, not passive consumption.
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 border-t border-[#DCE2E8] pt-6 text-sm">
              {[
                ["Structured Learning", "24-week curriculum organized into modules with explicit prerequisite rules."],
                ["Practical Assessments", "Debugging tasks, system reasoning, SQL/case studies, and technical reviews."],
                ["Mini Projects", "Individual deliverables reviewed against documented engineering rubrics."],
                ["Supervised Assignments", "Controlled sandbox tasks using synthetic datasets without exposing live systems."],
                ["Mentor Feedback", "Actionable written feedback, revision cycles, and recorded approval decisions."],
                ["Final Technical Evaluation", "Capstone walkthrough, viva, and criteria-gated certificate eligibility."],
              ].map(([title, desc]) => (
                <div key={title} className="space-y-1">
                  <h3 className="font-semibold text-[#10243A]">{title}</h3>
                  <p className="text-[#556577] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial 6-Month Timeline */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Six-Month Roadmap</p>
          <h2 className="mt-2 text-2xl font-semibold text-[#10243A] sm:text-3xl">
            A clear progression from fundamentals to evaluation.
          </h2>
        </div>

        <ol className="divide-y divide-[#DCE2E8] border-y border-[#DCE2E8]">
          {TIMELINE.map((step) => (
            <li key={step.month} className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline">
              <span className="sm:col-span-2 text-xs font-semibold uppercase tracking-wider text-[#137F78]">
                {step.month}
              </span>
              <h3 className="sm:col-span-4 text-base font-semibold text-[#10243A]">{step.title}</h3>
              <p className="sm:col-span-6 text-sm text-[#556577] leading-relaxed">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Supervised Industry Project Experience */}
      <section className="border-t border-[#DCE2E8] bg-[#10243A] text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5dd0c8]">Industry Project Experience</p>
            <h2 className="text-2xl font-semibold text-white sm:text-3xl">
              Realistic software workflows inside controlled sandbox environments.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Approved interns work on structured web, mobile, analytics, quality assurance, automation, and business case assignments using synthetic datasets. Confidential product details, internal architecture, and customer credentials are never disclosed publicly or to trainees.
            </p>
            <Link
              href="/internship"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5dd0c8] hover:underline pt-1"
            >
              Read internship standards <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-6">
            <EditorialImage
              src="/images/projects/sandbox-collaboration.webp"
              alt="Illustrative supervised sandbox project desk"
              label="Confidentiality-Safe Sandbox Assignments"
              aspectClass="aspect-[16/9]"
              className="border-white/15"
            />
          </div>
        </div>
      </section>

      {/* College Partnerships */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">For Academic Institutions</p>
            <h2 className="text-2xl font-semibold text-[#10243A] sm:text-3xl">
              Coordinated oversight for principals, HODs and placement teams.
            </h2>
            <p className="text-sm text-[#556577] leading-relaxed">
              Authorized institutional representatives receive isolated access strictly scoped to their own students, batches, attendance, and agreed reporting records.
            </p>
            <Link
              href="/college-partnership"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#10243A] px-5 text-sm font-medium text-[#10243A] hover:bg-[#F4F6F8] transition-colors"
            >
              Discuss a Partnership <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 border-t border-[#DCE2E8] pt-6 lg:border-t-0 lg:pt-0 text-sm">
            {[
              ["Student Performance Monitoring", "Track progress, assessment scores, and early intervention needs."],
              ["Academic Coordination", "Align internship milestones with semester calendars and faculty coordinators."],
              ["Institutional Reporting", "Download structured CSV reports for internal academic reviews."],
              ["Batch Management", "Organize departments and student nominations with unique enrollment links."],
              ["Guest Lecture Coordination", "Schedule approved sessions with transparent attendance logs."],
              ["Agreement Governance", "Recorded institutional allocations under approved written agreements only."],
            ].map(([title, desc]) => (
              <div key={title} className="space-y-1 border-b border-[#DCE2E8] pb-4">
                <h3 className="font-semibold text-[#10243A]">{title}</h3>
                <p className="text-[#556577] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#DCE2E8] bg-[#F4F6F8] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold text-[#10243A] mb-8">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#DCE2E8] border-y border-[#DCE2E8] bg-white px-5 rounded-lg border">
            {FAQS.map((faq, idx) => (
              <div key={faq.q}>
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#10243A] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[#556577] transition-transform ${openFaq === idx ? "rotate-180" : ""}`} />
                </button>
                {openFaq === idx && (
                  <p className="pb-4 text-sm text-[#556577] leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
