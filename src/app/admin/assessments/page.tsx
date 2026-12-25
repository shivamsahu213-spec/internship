"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Select } from "@/components/ui/input";
import { toast } from "sonner";

interface AsmtRow { id: string; round_number: number; title: string; pass_score_pct: number; programs?: { title: string }; questions?: { id: string }[]; }

export default function AdminAssessmentsPage() {
  const [list, setList] = useState<AsmtRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [qForm, setQForm] = useState({ assessmentId: "", prompt: "", opt0: "", opt1: "", opt2: "", opt3: "", correctIndex: "0", points: "20", explanation: "" });

  const load = () => {
    setLoading(true);
    fetch("/api/admin/assessments").then((r) => r.json()).then((j) => setList(j.assessments ?? [])).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/assessments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assessmentId: qForm.assessmentId,
        prompt: qForm.prompt,
        options: [qForm.opt0, qForm.opt1, qForm.opt2, qForm.opt3].filter(Boolean),
        correctIndex: Number(qForm.correctIndex),
        points: Number(qForm.points),
        explanation: qForm.explanation,
      }),
    });
    if (res.ok) {
      toast.success("Question added with server-only answer key.");
      setQForm({ assessmentId: qForm.assessmentId, prompt: "", opt0: "", opt1: "", opt2: "", opt3: "", correctIndex: "0", points: "20", explanation: "" });
      load();
    } else toast.error("Failed to save question.");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Academic Engine</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Assessments &amp; Server-Only Question Bank</h1>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white overflow-x-auto">
        {loading ? <div className="p-8 text-sm text-[#556577]">Loading assessments...</div> : list.length === 0 ? <div className="p-10 text-center text-sm text-[#556577]">No assessments configured yet.</div> : (
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F8] border-b border-[#DCE2E8] text-left text-xs font-semibold text-[#556577]"><tr><th className="p-3">Round</th><th className="p-3">Title</th><th className="p-3">Program</th><th className="p-3">Pass %</th><th className="p-3">Questions</th></tr></thead>
            <tbody className="divide-y divide-[#DCE2E8]">{list.map((a) => <tr key={a.id}><td className="p-3 text-xs font-semibold">R{a.round_number}</td><td className="p-3 font-medium text-[#10243A]">{a.title}</td><td className="p-3 text-xs">{a.programs?.title ?? "—"}</td><td className="p-3 text-xs">{a.pass_score_pct}%</td><td className="p-3 text-xs">{a.questions?.length ?? 0}</td></tr>)}</tbody>
          </table>
        )}
      </div>

      {list.length > 0 && (
        <form onSubmit={addQuestion} className="rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#10243A]">Add Question (Correct Answer Stored Server-Only)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Assessment *</Label><Select required value={qForm.assessmentId} onChange={(e) => setQForm({ ...qForm, assessmentId: e.target.value })}><option value="">Select assessment</option>{list.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}</Select></div>
            <div className="space-y-1"><Label>Correct Option Index (0–3)</Label><Input type="number" min={0} max={3} value={qForm.correctIndex} onChange={(e) => setQForm({ ...qForm, correctIndex: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Prompt *</Label><Input required value={qForm.prompt} onChange={(e) => setQForm({ ...qForm, prompt: e.target.value })} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input required placeholder="Option 0" value={qForm.opt0} onChange={(e) => setQForm({ ...qForm, opt0: e.target.value })} />
            <Input required placeholder="Option 1" value={qForm.opt1} onChange={(e) => setQForm({ ...qForm, opt1: e.target.value })} />
            <Input placeholder="Option 2" value={qForm.opt2} onChange={(e) => setQForm({ ...qForm, opt2: e.target.value })} />
            <Input placeholder="Option 3" value={qForm.opt3} onChange={(e) => setQForm({ ...qForm, opt3: e.target.value })} />
          </div>
          <div className="space-y-1"><Label>Explanation *</Label><Input required value={qForm.explanation} onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })} /></div>
          <button type="submit" className="h-9 rounded-md bg-[#10243A] px-4 text-xs font-medium text-white cursor-pointer">Save Question</button>
        </form>
      )}
    </div>
  );
}
