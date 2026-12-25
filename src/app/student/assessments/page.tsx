"use client";

import React, { useState } from "react";
import { CheckCircle2, Code2, ClipboardCheck, ShieldAlert, Send, RotateCcw } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function StudentAssessmentsPage() {
  const { state, activeStudent, submitAssessmentResult } = useDemoStore();
  const [activeId, setActiveId] = useState<string>("asmt-fs-r2");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [codeDraft, setCodeDraft] = useState<string>("");
  const [repoUrl, setRepoUrl] = useState("");
  const [lastResult, setLastResult] = useState<{ score: number; passed: boolean } | null>(null);

  const selected = state.assessments.find((a) => a.id === activeId) ?? state.assessments[0];
  const prevScore = activeStudent.assessmentScores[selected.id];

  const handleSelect = (id: string) => {
    setActiveId(id);
    setAnswers({});
    setLastResult(null);
    const next = state.assessments.find((a) => a.id === id);
    if (next?.codingPrompt) setCodeDraft(next.codingPrompt.starterCode);
  };

  const handleSubmitMcq = () => {
    if (!selected.questions.length) return;
    let earned = 0;
    const total = selected.questions.reduce((a, q) => a + q.points, 0);
    selected.questions.forEach((q) => {
      if (answers[q.id] !== undefined && q.correctIndices?.includes(answers[q.id])) {
        earned += q.points;
      }
    });
    const pct = Math.round((earned / total) * 100);
    const passed = pct >= selected.passScorePct;

    submitAssessmentResult({
      studentId: activeStudent.id,
      assessmentId: selected.id,
      score: pct,
      passed,
      feedback: passed ? "Passed! Next stage unlocked automatically." : "Score below threshold. Review explanations and retake.",
      unlockModuleId: selected.id === "asmt-fs-r2" ? "fs-m2" : selected.moduleId,
      nextModuleId: selected.id === "asmt-fs-r2" ? "fs-m3" : undefined,
    });
    setLastResult({ score: pct, passed });
    if (passed) {
      toast.success(`Passed with ${pct}%!${selected.id === "asmt-fs-r2" ? " Month 3 Mini Project is now UNLOCKED!" : ""}`);
    } else {
      toast.error(`Scored ${pct}%. Pass threshold is ${selected.passScorePct}%. Remediation available.`);
    }
  };

  const handleSubmitCodeOrRepo = () => {
    if (selected.type === "coding" && !codeDraft.trim()) {
      toast.error("Please enter your code solution before submitting.");
      return;
    }
    if (selected.type !== "coding" && !repoUrl.trim()) {
      toast.error("Please provide a submission link or GitHub repository URL.");
      return;
    }
    submitAssessmentResult({
      studentId: activeStudent.id,
      assessmentId: selected.id,
      score: 0,
      passed: false,
      feedback: "Submitted for manual mentor review. No automated execution performed (Judge0 adapter pending).",
    });
    toast.success("Submission queued for mentor review (no fake execution run).");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Assessments & Coding Challenges</h1>
        <p className="text-sm text-slate-600 mt-1">
          Complete Round 2 Quiz with 60%+ to unlock Month 3 automatically on your roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Assessment list */}
        <div className="lg:col-span-4 space-y-2.5">
          {state.assessments.map((a) => {
            const sc = activeStudent.assessmentScores[a.id];
            return (
              <button
                key={a.id}
                onClick={() => handleSelect(a.id)}
                className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  a.id === selected.id
                    ? "border-indigo-400 bg-indigo-50/70"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    Round {a.roundNumber}
                  </span>
                  {sc?.passed ? (
                    <StatusBadge status="Passed" />
                  ) : sc ? (
                    <Badge variant="warning">{sc.score}%</Badge>
                  ) : (
                    <Badge variant="secondary">{a.type.toUpperCase()}</Badge>
                  )}
                </div>
                <p className="text-sm font-semibold text-navy-900">{a.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Pass: {a.passScorePct}% · {a.isTechnical ? "Technical" : "Non-Technical"}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active assessment workspace */}
        <div className="lg:col-span-8">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant="indigo">{selected.roundName}</Badge>
                <Badge variant={selected.isTechnical ? "secondary" : "teal"}>
                  {selected.isTechnical ? "Technical" : "Non-Technical (No Coding Required)"}
                </Badge>
                {prevScore && <Badge variant={prevScore.passed ? "success" : "warning"}>Best: {prevScore.score}% ({prevScore.attempts} att.)</Badge>}
              </div>
              <CardTitle className="text-lg">{selected.title}</CardTitle>
              <CardDescription>{selected.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {selected.type === "mcq" && selected.questions.length > 0 && (
                <>
                  {lastResult && (
                    <div
                      className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${
                        lastResult.passed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-rose-200 bg-rose-50 text-rose-900"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <CheckCircle2 className="h-5 w-5" />
                        <span>
                          You scored {lastResult.score}% — {lastResult.passed ? "Passed! Roadmap updated." : "Below pass threshold. Review explanations & retry."}
                        </span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => { setAnswers({}); setLastResult(null); }}>
                        <RotateCcw className="h-3.5 w-3.5" /> Retake
                      </Button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {selected.questions.map((q, idx) => (
                      <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                        <p className="text-sm font-semibold text-navy-900">
                          {idx + 1}. {q.prompt} <span className="text-xs font-normal text-slate-400">({q.points} pts)</span>
                        </p>
                        <div className="space-y-1.5">
                          {(q.options ?? []).map((opt, optIdx) => (
                            <label
                              key={opt}
                              className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
                                answers[q.id] === optIdx
                                  ? "border-indigo-400 bg-indigo-50 text-indigo-900"
                                  : "border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={answers[q.id] === optIdx}
                                onChange={() => setAnswers({ ...answers, [q.id]: optIdx })}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                        {lastResult && (
                          <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                            <strong>Explanation:</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <Button variant="primary" size="lg" onClick={handleSubmitMcq} className="w-full sm:w-auto">
                    <ClipboardCheck className="h-4 w-4" /> Submit Assessment & Grade
                  </Button>
                </>
              )}

              {selected.type === "coding" && selected.codingPrompt && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Security Notice:</strong> Untrusted code is NEVER executed on the Next.js/Vercel server. Your submission goes to manual mentor review; a Judge0 sandbox adapter is prepared in <code>src/lib/code-execution/judge0-adapter.ts</code>.
                    </span>
                  </div>
                  <div className="text-sm text-slate-700 space-y-2">
                    <p className="font-semibold text-navy-900">{selected.codingPrompt.title}</p>
                    <p>{selected.codingPrompt.statement}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-100 p-2.5 font-mono"><strong>Sample Input:</strong><br />{selected.codingPrompt.sampleInput}</div>
                      <div className="rounded-lg bg-slate-100 p-2.5 font-mono"><strong>Expected Output:</strong><br />{selected.codingPrompt.sampleOutput}</div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5"><Code2 className="h-3.5 w-3.5" /> Code Editor ({selected.codingPrompt.language})</Label>
                    <textarea
                      value={codeDraft || selected.codingPrompt.starterCode}
                      onChange={(e) => setCodeDraft(e.target.value)}
                      className="w-full min-h-[220px] rounded-xl border border-slate-700 bg-navy-950 p-4 font-mono text-xs text-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <Button variant="primary" onClick={handleSubmitCodeOrRepo}>
                    <Send className="h-4 w-4" /> Submit Code for Mentor Review
                  </Button>
                </div>
              )}

              {selected.type !== "mcq" && selected.type !== "coding" && (
                <div className="space-y-4">
                  {selected.rubric && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Evaluation Rubric</p>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {selected.rubric.map((r) => <li key={r}>• {r}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label>Submission / GitHub Repository / Presentation Link</Label>
                    <Input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/..." />
                  </div>
                  <Button variant="primary" onClick={handleSubmitCodeOrRepo}>
                    <Send className="h-4 w-4" /> Submit for Mentor Evaluation
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
