"use client";

import React, { useState } from "react";
import { CheckCircle2, FileText, GitBranch, MessageSquare, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const CHECKLIST = [
  { id: "c1", label: "Resume highlights measurable project deliverables (not buzzwords)" },
  { id: "c2", label: "GitHub profile includes clean READMEs & architecture diagrams" },
  { id: "c3", label: "Portfolio deploys live responsive previews with zero console errors" },
  { id: "c4", label: "Completed 1 technical or domain mock interview with mentor" },
  { id: "c5", label: "LinkedIn headline reflects verified skills & sandbox project work" },
];

export default function StudentCareerPage() {
  const [done, setDone] = useState<string[]>(["c2"]);
  const toggle = (id: string) =>
    setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Career Readiness</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Practical preparation for interviews and portfolios. SynoStack Campus does not promise guaranteed placements.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Portfolio & Interview Readiness Checklist ({done.length}/{CHECKLIST.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2.5">
          {CHECKLIST.map((item) => {
            const checked = done.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className={`w-full text-left flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors cursor-pointer ${
                  checked ? "border-emerald-200 bg-emerald-50/70 text-emerald-900" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${checked ? "text-emerald-600" : "text-slate-300"}`} />
                <span className={checked ? "line-through opacity-80" : ""}>{item.label}</span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5 space-y-2"><FileText className="h-5 w-5 text-indigo-600" /><h3 className="text-sm font-bold text-navy-900">Resume Guidance</h3><p className="text-xs text-slate-600">Structure internship bullets using Action → Tool → Measurable Result.</p><Badge variant="secondary">Guide Active</Badge></CardContent></Card>
        <Card><CardContent className="p-5 space-y-2"><GitBranch className="h-5 w-5 text-slate-800" /><h3 className="text-sm font-bold text-navy-900">GitHub Profile Audit</h3><p className="text-xs text-slate-600">Pin your Month 3 mini project and partner sandbox PR walkthroughs.</p><Badge variant="secondary">Checklist Ready</Badge></CardContent></Card>
        <Card><CardContent className="p-5 space-y-2"><MessageSquare className="h-5 w-5 text-teal-600" /><h3 className="text-sm font-bold text-navy-900">Mock Interviews</h3><p className="text-xs text-slate-600">Request a Month 6 mentor mock interview slot.</p><Button variant="outline" size="sm" onClick={() => toast.success("Mock interview request noted (Demo preview).")}>Request Slot</Button></CardContent></Card>
      </div>

      <Card className="border-indigo-200 bg-indigo-50/50">
        <CardContent className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-bold text-navy-900 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600" /> AI Resume & Interview Assistant (Coming Soon)
            </p>
            <p className="text-xs text-slate-600">Optional future adapter configured without paid API dependencies in Demo Mode.</p>
          </div>
          <Badge variant="indigo">Future Integration</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
