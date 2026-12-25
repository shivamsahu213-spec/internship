"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Clock, BookOpen } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";

export default function ProgramsPage() {
  const { state } = useDemoStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [trackType, setTrackType] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(state.programs.map((p) => p.category)))],
    [state.programs]
  );

  const filtered = useMemo(() => {
    return state.programs.filter((p) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q));
      const matchCat = category === "All" || p.category === category;
      const matchStatus = status === "All" || p.status === status;
      const matchType =
        trackType === "All" ||
        (trackType === "Technical" && p.isTechnical) ||
        (trackType === "Non-Technical" && !p.isTechnical);
      return matchQuery && matchCat && matchStatus && matchType;
    });
  }, [state.programs, query, category, status, trackType]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Program Catalog</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy-900">
          Six-Month Industrial Internship Tracks
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl">
          Six core domains include full seeded curricula and assessments. Fourteen additional domains are configured as upcoming tracks until curricula and mentors are approved.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search programs or stack..."
            className="pl-9"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Enrollment Open">Enrollment Open</option>
          <option value="Coming Soon">Coming Soon</option>
          <option value="Draft">Draft</option>
        </Select>
        <Select value={trackType} onChange={(e) => setTrackType(e.target.value)}>
          <option value="All">Technical & Non-Technical</option>
          <option value="Technical">Technical Only</option>
          <option value="Non-Technical">Non-Technical Friendly</option>
        </Select>
      </div>

      <p className="text-xs text-slate-500 mb-4">Showing {filtered.length} of {state.programs.length} configured domains</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((prog) => (
          <Link key={prog.id} href={`/programs/${prog.slug}`} className="group">
            <Card className="h-full transition-all hover:border-indigo-300 hover:shadow-md">
              <CardContent className="p-5 flex flex-col h-full">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <StatusBadge status={prog.status} />
                  <Badge variant={prog.isTechnical ? "indigo" : "teal"}>
                    {prog.isTechnical ? "Technical" : "Non-Tech"}
                  </Badge>
                </div>
                <h2 className="text-base font-semibold text-navy-900 group-hover:text-indigo-600 transition-colors">
                  {prog.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{prog.category} · {prog.difficulty}</p>
                <p className="mt-2.5 text-sm text-slate-600 flex-1 leading-relaxed">
                  {prog.shortDescription}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prog.techStack.slice(0, 4).map((t) => (
                    <span key={t} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-3 text-slate-500">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {prog.durationMonths}m</span>
                    <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {prog.hasDetailedCurriculum ? "6 Modules" : "Roadmap"}</span>
                  </span>
                  <span className="font-semibold text-indigo-600 flex items-center gap-1">
                    {formatINRFromPaise(prog.feePaise)} <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
