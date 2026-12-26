"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface VersionRow {
  id: string;
  version_number: number;
  changelog?: string | null;
  is_current: boolean;
  published_at?: string | null;
  review_status?: string;
  reviewed_at?: string | null;
  approved_at?: string | null;
  review_feedback?: string | null;
}
interface MonthRow {
  id: string;
  month_number: number;
  title: string;
  theme: string;
  is_active?: boolean;
  modules: {
    id: string;
    title: string;
    is_active?: boolean;
    lessons: { id: string; title: string; duration_minutes: number; is_active?: boolean }[];
    assignments?: { id: string; title: string }[];
  }[];
}
interface ReviewLog {
  id: string;
  entity_type: string;
  from_status: string | null;
  to_status: string;
  reviewer_role: string;
  feedback: string | null;
  created_at: string;
}
interface Counts {
  months: number;
  modules: number;
  lessons: number;
  assignments: number;
  assessments: number;
  questions: number;
  projects: number;
}

export default function AdminCurriculumPage() {
  const [programs, setPrograms] = useState<{ id: string; title: string; status: string }[]>([]);
  const [programId, setProgramId] = useState("");
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [version, setVersion] = useState<VersionRow | null>(null);
  const [versionId, setVersionId] = useState("");
  const [months, setMonths] = useState<MonthRow[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [reviewLogs, setReviewLogs] = useState<ReviewLog[]>([]);
  const [migration008Ready, setMigration008Ready] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [lessonForm, setLessonForm] = useState({ moduleId: "", title: "", content: "", resourceUrl: "" });

  const loadCurriculum = (pid: string, vid?: string) => {
    const qs = new URLSearchParams({ programId: pid });
    if (vid) qs.set("versionId", vid);
    fetch(`/api/admin/curriculum?${qs.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        setVersions(j.versions ?? []);
        setVersion(j.version ?? null);
        if (j.version?.id) setVersionId(j.version.id);
        setMonths(j.months ?? []);
        setCounts(j.counts ?? null);
        setReviewLogs(j.reviewLogs ?? []);
        setMigration008Ready(j.migration008Ready !== false);
      });
  };

  useEffect(() => {
    fetch("/api/admin/curriculum")
      .then((r) => r.json())
      .then((j) => {
        setPrograms(j.programs ?? []);
        if (j.programs?.[0]?.id) setProgramId(j.programs[0].id);
      });
  }, []);

  useEffect(() => {
    if (!programId) return;
    setVersionId("");
    loadCurriculum(programId);
  }, [programId]);

  const changeVersion = (vid: string) => {
    setVersionId(vid);
    loadCurriculum(programId, vid);
  };

  const transitionReview = async (reviewStatus: string) => {
    if (!version) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/curriculum", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: version.id, reviewStatus, feedback }),
      });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error || "Could not update review status.");
        return;
      }
      toast.success(`Version v${version.version_number} marked "${reviewStatus}".`);
      setFeedback("");
      loadCurriculum(programId, version.id);
    } finally {
      setBusy(false);
    }
  };

  const publishVersion = async () => {
    if (!version) return;
    if (!confirm(`Publish v${version.version_number} as the new current version? Existing enrolled students remain permanently pinned to their assigned version.`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/admin/curriculum", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: version.id, feedback }),
      });
      const j = await res.json();
      if (!res.ok) {
        toast.error(j.error || "Publish failed.");
        return;
      }
      toast.success(`Published v${version.version_number} transactionally.`);
      setFeedback("");
      loadCurriculum(programId, version.id);
    } finally {
      setBusy(false);
    }
  };

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lessonForm),
    });
    if (res.ok) {
      toast.success("Draft lesson added to Supabase (inactive until version published).");
      setLessonForm({ moduleId: "", title: "", content: "", resourceUrl: "" });
      loadCurriculum(programId, version?.id);
    } else toast.error("Failed to create lesson.");
  };

  const allMods = months.flatMap((m) =>
    (m.modules ?? []).map((mod) => ({ id: mod.id, label: `M${m.month_number}: ${mod.title}` }))
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Engine</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Curriculum Review &amp; Editor</h1>
          <p className="text-xs text-[#556577]">
            Inspect versions, record formal review feedback, approve, and publish safely without affecting existing pinned students.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={programId} onChange={(e) => setProgramId(e.target.value)} className="w-64">
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </Select>
          {versions.length > 0 && (
            <Select value={versionId} onChange={(e) => changeVersion(e.target.value)} className="w-44">
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version_number} {v.is_current && v.published_at ? "(Current)" : "(Draft)"}
                </option>
              ))}
            </Select>
          )}
        </div>
      </div>

      {!migration008Ready && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <strong>Migration 008 pending:</strong> Apply <code>supabase/migrations/008_academic_review_workflow.sql</code> in Supabase SQL Editor to enable persistent review transitions, feedback logs, and transactional publication.
        </div>
      )}

      {version && (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[#10243A]">Version v{version.version_number}</span>
                <StatusBadge status={version.review_status || (version.published_at ? "Published" : "Draft")} />
                {version.is_current && version.published_at ? (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Current Published</span>
                ) : (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">Not Live to Students</span>
                )}
              </div>
              {version.changelog && <p className="text-xs text-[#556577] max-w-3xl">{version.changelog}</p>}
              {version.review_feedback && (
                <p className="text-xs text-[#25364A] bg-[#F4F6F8] border border-[#DCE2E8] rounded px-3 py-2">
                  <strong>Latest Feedback:</strong> {version.review_feedback}
                </p>
              )}
            </div>
            {counts && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                {[
                  ["Months", counts.months],
                  ["Weeks", counts.modules],
                  ["Lessons", counts.lessons],
                  ["Assign.", counts.assignments],
                  ["Rounds", counts.assessments],
                  ["Questions", counts.questions],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded border border-[#DCE2E8] bg-[#F4F6F8] px-3 py-1.5">
                    <div className="text-xs font-semibold text-[#10243A]">{val}</div>
                    <div className="text-[10px] text-[#556577]">{label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[#DCE2E8] pt-4 space-y-3">
            <div className="space-y-1">
              <Label>Reviewer Feedback / Change Request Notes</Label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Document technical findings, verified references, requested corrections, or approval notes..."
                className="min-h-[70px]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => transitionReview("Under Review")} className="h-9 rounded-md border border-[#DCE2E8] bg-white px-3 text-xs font-medium text-[#10243A] hover:bg-[#F4F6F8] cursor-pointer disabled:opacity-50">
                Mark Under Review
              </button>
              <button type="button" disabled={busy} onClick={() => transitionReview("Changes Requested")} className="h-9 rounded-md border border-amber-300 bg-amber-50 px-3 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer disabled:opacity-50">
                Request Changes
              </button>
              <button type="button" disabled={busy} onClick={() => transitionReview("Approved")} className="h-9 rounded-md bg-[#137F78] px-3 text-xs font-medium text-white hover:opacity-90 cursor-pointer disabled:opacity-50">
                Approve Version
              </button>
              <button type="button" disabled={busy || version.review_status !== "Approved"} onClick={publishVersion} className="h-9 rounded-md bg-[#10243A] px-3 text-xs font-medium text-white hover:opacity-90 cursor-pointer disabled:opacity-40">
                Publish Transactionally
              </button>
              <button type="button" disabled={busy} onClick={() => transitionReview("Archived")} className="h-9 rounded-md border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-50">
                Archive
              </button>
            </div>
          </div>

          {reviewLogs.length > 0 && (
            <div className="border-t border-[#DCE2E8] pt-3 space-y-1.5">
              <p className="text-xs font-semibold text-[#10243A]">Recent Review History</p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {reviewLogs.map((log) => (
                  <div key={log.id} className="text-xs text-[#556577] flex flex-wrap justify-between gap-2 border-b border-[#F0F2F5] pb-1">
                    <span>
                      <strong>{log.from_status ?? "—"}</strong> → <strong>{log.to_status}</strong>
                      {log.feedback ? ` — ${log.feedback}` : ""}
                    </span>
                    <span className="text-[11px]">{new Date(log.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {months.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">
          No curriculum version seeded for this program yet.
        </div>
      ) : (
        <div className="space-y-4">
          {months.map((m) => (
            <div key={m.id} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Month {m.month_number}</p>
                <span className="text-[11px] text-[#556577]">{m.is_active ? "Active" : "Draft"}</span>
              </div>
              <h2 className="text-base font-semibold text-[#10243A]">
                {m.title} — <span className="font-normal text-[#556577]">{m.theme}</span>
              </h2>
              {(m.modules ?? []).map((mod) => (
                <div key={mod.id} className="pt-2 space-y-1">
                  <p className="text-sm font-medium text-[#10243A]">
                    {mod.title} <span className="text-[11px] font-normal text-[#556577]">({mod.is_active ? "Active" : "Draft"})</span>
                  </p>
                  <ul className="pl-4 list-disc text-xs text-[#556577] space-y-0.5">
                    {(mod.lessons ?? []).map((l) => (
                      <li key={l.id}>
                        {l.title} ({l.duration_minutes}m) {!l.is_active ? <span className="text-amber-700">[Draft]</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {allMods.length > 0 && (
        <form onSubmit={addLesson} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#10243A]">Add Draft Lesson</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Module *</Label>
              <Select required value={lessonForm.moduleId} onChange={(e) => setLessonForm({ ...lessonForm, moduleId: e.target.value })}>
                <option value="">Select module</option>
                {allMods.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Lesson Title *</Label>
              <Input required value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Reference URL</Label>
            <Input value={lessonForm.resourceUrl} onChange={(e) => setLessonForm({ ...lessonForm, resourceUrl: e.target.value })} placeholder="https://..." />
          </div>
          <div className="space-y-1">
            <Label>Lesson Content *</Label>
            <Textarea required value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} />
          </div>
          <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">
            Add Draft Lesson
          </button>
        </form>
      )}
    </div>
  );
}
