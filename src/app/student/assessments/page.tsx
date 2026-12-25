"use client";

import React, { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { toast } from "sonner";

interface QuestionRow { id: string; prompt: string; options: string[]; points: number; }
interface AsmtRow { id: string; round_number: number; title: string; description: string; pass_score_pct: number; questions: QuestionRow[]; }

export default function StudentAssessmentsPage() {
  const [activated, setActivated] = useState(true);
  const [assessments, setAssessments] = useState<AsmtRow[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [disclosure, setDisclosure] = useState("");
  const [result, setResult] = useState<{ scorePct: number; passed: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/assessments").then((r) => r.json()).then((j) => {
      setActivated(Boolean(j.activated));
      setAssessments(j.assessments ?? []);
      if (j.assessments?.[0]?.id) setSelectedId(j.assessments[0].id);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading assessments...</div>;
  if (!activated) return <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 flex gap-2"><Lock className="h-5 w-5 shrink-0" /><span>Formal assessments unlock after enrollment activation.</span></div>;

  const active = assessments.find((a) => a.id === selectedId);

  const submit = async () => {
    if (!active) return;
    const res = await fetch("/api/student/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessmentId: active.id, answers, aiDisclosure: disclosure || undefined }),
    });
    const j = await res.json();
    if (!res.ok) { toast.error(j.error || "Submission failed"); return; }
    setResult({ scorePct: j.scorePct, passed: j.passed });
    toast[j.passed ? "success" : "error"](`Graded server-side: ${j.scorePct}% (${j.passed ? "Passed" : "Below threshold"})`);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Evaluation Engine</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assessments</h1>
        <p className="text-xs text-[#556577]">All grading runs server-side against restricted answer keys.</p>
      </div>
      {!active ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No formal assessments assigned to your program yet.</div> : (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[#10243A]">{active.title}</h2>
            <p className="text-xs text-[#556577]">Pass threshold: {active.pass_score_pct}%</p>
          </div>
          {result && (
            <div className={`rounded-md p-4 text-sm font-medium border ${result.passed ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
              Result: {result.scorePct}% — {result.passed ? "Passed" : "Below pass threshold. Review and retry."}
            </div>
          )}
          <div className="space-y-4">
            {(active.questions ?? []).map((q, idx) => (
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
          </div>
          <div className="space-y-1">
            <Label>AI Assistance Disclosure (optional)</Label>
            <Input value={disclosure} onChange={(e) => setDisclosure(e.target.value)} placeholder="Briefly note any references or tools consulted..." />
          </div>
          <button onClick={submit} className="h-10 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white cursor-pointer">Submit for Server Grading</button>
        </div>
      )}
    </div>
  );
}
