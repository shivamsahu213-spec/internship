"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { EditorialImage } from "@/components/ui/editorial-image";
import { Input, Select } from "@/components/ui/input";
import { formatINRFromPaise } from "@/lib/utils";

interface ProgramRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_technical: boolean;
  short_description: string;
  difficulty: string;
  duration_months: number;
  fee_paise: number;
  tech_stack: string[];
  status: string;
}

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [track, setTrack] = useState("All");

  useEffect(() => {
    fetch("/api/public/programs")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Failed to load programs");
        setPrograms(j.programs ?? []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Database error"))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(programs.map((p) => p.category)))],
    [programs]
  );

  const filtered = programs.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.short_description.toLowerCase().includes(q) ||
      (p.tech_stack ?? []).some((t) => t.toLowerCase().includes(q));
    const matchCat = category === "All" || p.category === category;
    const matchTrack =
      track === "All" ||
      (track === "Technical" && p.is_technical) ||
      (track === "Non-Technical" && !p.is_technical);
    return matchQ && matchCat && matchTrack;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Catalog</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#10243A]">Industrial Training Programs</h1>
        <p className="mt-2 text-sm text-[#556577] leading-relaxed">
          All program records are loaded directly from our database. Enrollment opens only when curricula, mentors, and batch schedules are verified.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 bg-[#F4F6F8] p-4 rounded-lg border border-[#DCE2E8]">
        <div className="relative">
          <Search className="h-4 w-4 text-[#556577] absolute left-3 top-3" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search domains or skills..." className="pl-9 bg-white" />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="bg-white">
          {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>)}
        </Select>
        <Select value={track} onChange={(e) => setTrack(e.target.value)} className="bg-white">
          <option value="All">Technical & Non-Technical</option>
          <option value="Technical">Technical Tracks</option>
          <option value="Non-Technical">Non-Technical & Business</option>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-64 animate-pulse rounded-lg bg-[#F4F6F8] border border-[#DCE2E8]" />)}
        </div>
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          Unable to load program catalog: {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-12 text-center text-sm text-[#556577]">
          No programs match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prog) => (
            <Link key={prog.id} href={`/programs/${prog.slug}`} className="group flex flex-col overflow-hidden rounded-lg border border-[#DCE2E8] bg-white hover:border-[#10243A]/40 transition-colors">
              <EditorialImage
                src={`/images/programs/${prog.slug}.webp`}
                alt={prog.title}
                label={prog.category}
                aspectClass="aspect-[16/9]"
                className="rounded-none border-0 border-b border-[#DCE2E8]"
              />
              <div className="flex flex-1 flex-col p-5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#556577]">
                  <span className="text-[#137F78]">{prog.status}</span>
                  <span>{prog.difficulty}</span>
                </div>
                <h2 className="text-base font-semibold text-[#10243A] group-hover:text-[#137F78] transition-colors">{prog.title}</h2>
                <p className="text-sm text-[#556577] flex-1 leading-relaxed">{prog.short_description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(prog.tech_stack ?? []).slice(0, 4).map((t) => (
                    <span key={t} className="rounded bg-[#F4F6F8] border border-[#DCE2E8] px-2 py-0.5 text-[11px] text-[#25364A]">{t}</span>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#DCE2E8] flex items-center justify-between text-xs text-[#25364A]">
                  <span>{prog.duration_months} months · {formatINRFromPaise(prog.fee_paise)}</span>
                  <span className="font-medium text-[#137F78]">View Syllabus →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
