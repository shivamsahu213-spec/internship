"use client";

import React, { useEffect, useState } from "react";
import { Lock, Save, ShieldAlert } from "lucide-react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

interface QuestionRow { id: string; prompt: string; options: string[]; points: number; }
interface AsmtRow { id: string; round_number: number; round_name: string; title: string; description: string; assessment_type: string; pass_score_pct: number; time_limit_minutes: number; questions: QuestionRow[]; }
interface AttemptRow { id: string; assessment_id: string; score_pct: number | null; passed: boolean | null; status: string; feedback: string | null; }

export default function StudentAssessmentsPage() {
  const [activated, setActivated] = useState(true);
  const [assessments, setAssessments] = useState<AsmtRow[]>([]);
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [codeDraft, setCodeDraft] = useState("");
  const [explanation, setExplanation] = useState("");
  const [disclosure, setDisclosure] = useState("");
  const [result, setResult] = useState<{ scorePct: number; passed: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/student/assessments").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setAssessments(j.assessments ?? []);
      setAttempts(j.attempts ?? []);
      if (!selectedId && j.assessments?.[0]?.id) setSelectedId(j.assessments[0].id);
    }).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading assessment workspace...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 flex gap-2"><Lock className="h-5 w-5 shrink-0" /><span>Assessments unlock after enrollment activation.</span></div>;

  const active = assessments.find((a) => a.id === selectedId);
  const activeAttempts = attempts.filter((a) => a.assessment_id === active?.id);

  const submitMcq = async () => {
    if (!active) return;
    const res = await fetch("/api/student/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessmentId: active.id, answers, aiDisclosure: disclosure || undefined }),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Submission failed"); return; }
    setResult({ scorePct: j.scorePct, passed: j.passed });
    toast[j.passed ? "success" : "error"](`Server-graded: ${j.scorePct}% (${j.passed ? "Passed" : "Retry available"})`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Technical Evaluation Workspace</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Six-Round Assessments</h1>
        <p className="text-xs text-[#556577]">Answer keys remain server-only. Practical code submissions are manually graded by mentors — untrusted code is never executed on platform servers.</p>
      </div>

      {assessments.length === 0 ? (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No formal assessments assigned to your program yet.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {assessments.map((a) => (
              <button
                key={a.id}
                onClick={() => { setSelectedId(a.id); setResult(null); }}
                className={`w-full text-left rounded-lg border p-3.5 cursor-pointer transition-colors ${a.id === selectedId ? "border-[#137F78] bg-[#EDF7F6]" : "border-[#DCE2E8] bg-white hover:bg-[#F4F6F8]"}`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#137F78]">Round {a.round_number} · {a.assessment_type}</p>
                <p className="text-sm font-medium text-[#10243A] mt-0.5">{a.title}</p>
                <p className="text-[11px] text-[#556577]">Pass {a.pass_score_pct}%{a.time_limit_minutes ? ` · ${a.time_limit_minutes}m` : ""}</p>
              </button>
            ))}
          </div>

          {active && (
            <div className="lg:col-span-8 rounded-lg border border-[#DCE2E8] bg-white p-6 space-y-5">
              <div className="space-y-1 border-b border-[#DCE2E8] pb-4">
                <p className="text-xs font-semibold text-[#137F78]">{active.round_name}</p>
                <h2 className="text-lg font-semibold text-[#10243A]">{active.title}</h2>
                <p className="text-xs text-[#556577]">{active.description}</p>
              </div>

              {result && (
                <div className={`rounded-md p-4 text-sm font-medium border ${result.passed ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
                  Score: {result.scorePct}% — {result.passed ? "Passed" : "Below threshold"}
                </div>
              )}

              {active.assessment_type === "mcq" && active.questions?.length > 0 ? (
                <div className="space-y-4">
                  {active.questions.map((q, idx) => (
                    <div key={q.id} className="rounded-md border border-[#DCE2E8] p-4 space-y-2">
                      <p className="text-sm font-medium text-[#10243A]">{idx + 1}. {q.prompt} <span className="text-xs text-[#556577]">({q.points} pts)</span></p>
                      <div className="space-y-1.5">
                        {(q.options ?? []).map((opt, oi) => (
                          <label key={opt} className="flex items-center gap-2 text-sm text-[#25364A] cursor-pointer">
                            <input type="radio" name={q.id} checked={answers[q.id] === oi} onChange={() => setAnswers({ ...answers, [q.id]: oi })} />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="space-y-1"><Label>AI Usage Disclosure</Label><Input value={disclosure} onChange={(e) => setDisclosure(e.target.value)} placeholder="State references/tools consulted, if any" /></div>
                  <button onClick={submitMcq} className="h-10 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white cursor-pointer">Submit for Server Grading</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>Manual mentor grading mode. Automated code execution is intentionally disabled until an isolated execution sandbox is connected.</span>
                  </div>
                  <div className="space-y-1"><Label>Source Code / Debugging Solution</Label><Textarea value={codeDraft} onChange={(e) => setCodeDraft(e.target.value)} className="font-mono text-xs min-h-[180px]" placeholder="// Paste code or repository artifact summary here..." /></div>
                  <div className="space-y-1"><Label>Architecture / Technical Explanation</Label><Textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Explain key trade-offs, edge cases, and verification steps..." /></div>
                  <div className="space-y-1"><Label>AI Usage Disclosure</Label><Input value={disclosure} onChange={(e) => setDisclosure(e.target.value)} /></div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => toast.success("Draft saved locally in your browser session.")} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCE2E8] px-4 text-xs font-medium text-[#25364A] cursor-pointer"><Save className="h-3.5 w-3.5" /> Save Draft</button>
                    <button onClick={() => toast.info("Practical submissions are accepted through the assigned task workflow under My Tasks.")} className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Submit via Assigned Task</button>
                  </div>
                </div>
              )}

              {activeAttempts.length > 0 && (
                <div className="border-t border-[#DCE2E8] pt-4 space-y-2">
                  <p className="text-xs font-semibold text-[#10243A]">Submission History</p>
                  {activeAttempts.map((at) => (
                    <div key={at.id} className="flex justify-between items-center text-xs border border-[#DCE2E8] rounded p-2.5">
                      <span>Score: <strong>{at.score_pct ?? "Pending"}%</strong> · {at.feedback}</span>
                      <StatusBadge status={at.passed ? "Passed" : at.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
