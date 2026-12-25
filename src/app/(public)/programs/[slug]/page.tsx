"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { EditorialImage } from "@/components/ui/editorial-image";
import { formatINRFromPaise } from "@/lib/utils";

interface ProgramDetail {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_technical: boolean;
  description: string;
  eligibility: string;
  prerequisites: string[];
  duration_months: number;
  difficulty: string;
  tech_stack: string[];
  learning_objectives: string[];
  skills_acquired: string[];
  mentor_requirements: string;
  completion_criteria: string[];
  fee_paise: number;
  status: string;
}

const SIX_ROUNDS = [
  "Round 1 — Fundamentals and logical reasoning",
  "Round 2 — Domain-specific technical implementation",
  "Round 3 — Debugging and existing codebase / case repair",
  "Round 4 — System design and practical engineering",
  "Round 5 — Supervised industry project evaluation",
  "Round 6 — Technical viva and live modification",
];

export default function ProgramDetailPage() {
  const params = useParams<{ slug: string }>();
  const [program, setProgram] = useState<ProgramDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/public/programs/${encodeURIComponent(params.slug)}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Program not found");
        setProgram(j.program);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-[#556577]">Loading program details...</div>;
  }

  if (error || !program) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#10243A]">Program unavailable</h1>
        <p className="text-sm text-[#556577]">{error ?? "This program could not be found."}</p>
        <Link href="/programs" className="inline-flex h-10 items-center rounded-md bg-[#10243A] px-5 text-sm font-medium text-white">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Link href="/programs" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#556577] hover:text-[#10243A]">
        <ArrowLeft className="h-4 w-4" /> Back to Programs
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">
              {program.category} · {program.status} · {program.difficulty}
            </p>
            <h1 className="text-3xl font-semibold text-[#10243A] sm:text-4xl">{program.title}</h1>
            <p className="text-base text-[#25364A] leading-relaxed">{program.description}</p>
          </div>

          <EditorialImage
            src={`/images/programs/${program.slug}.webp`}
            alt={program.title}
            label={`${program.title} · 24-Week Curriculum`}
            aspectClass="aspect-[16/9]"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-y border-[#DCE2E8] py-6 text-sm">
            <div>
              <h2 className="font-semibold text-[#10243A] mb-3">Learning Objectives</h2>
              <ul className="space-y-2 text-[#556577]">
                {(program.learning_objectives ?? []).map((o) => (
                  <li key={o} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#137F78] shrink-0 mt-0.5" /><span>{o}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-semibold text-[#10243A] mb-3">Completion Criteria</h2>
              <ul className="space-y-2 text-[#556577]">
                {(program.completion_criteria ?? []).map((c) => (
                  <li key={c} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#10243A] shrink-0 mt-0.5" /><span>{c}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[#10243A]">Six-Round Assessment Architecture</h2>
            <p className="text-sm text-[#556577]">
              Formal assessments evaluate genuine implementation ability, debugging skill, and decision-making. Answer keys and hidden test criteria remain strictly server-side.
            </p>
            <ul className="divide-y divide-[#DCE2E8] border-y border-[#DCE2E8] text-sm text-[#25364A]">
              {SIX_ROUNDS.map((r) => (
                <li key={r} className="py-3">{r}</li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-semibold text-[#10243A] mb-1">Eligibility</h3>
              <p className="text-[#556577]">{program.eligibility}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#10243A] mb-1">Mentor Requirements</h3>
              <p className="text-[#556577]">{program.mentor_requirements}</p>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#556577]">Program Fee</p>
              <p className="text-3xl font-semibold text-[#10243A] mt-1">{formatINRFromPaise(program.fee_paise)}</p>
              <p className="text-xs text-[#556577] mt-1">{program.duration_months} months · 24-week structured track</p>
            </div>
            <Link
              href={`/student/register?program=${program.slug}`}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#10243A] text-sm font-medium text-white hover:bg-[#16304C] transition-colors"
            >
              {program.status === "Enrollment Open" || program.status === "Active" ? "Apply Now" : "Register Interest"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="text-xs text-[#556577] leading-relaxed border-t border-[#DCE2E8] pt-4">
              Fees are paid externally via approved offline methods and verified manually by administrators. SynoStack Campus does not use payment gateways or guarantee placements.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
