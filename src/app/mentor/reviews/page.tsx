"use client";

import React, { useState } from "react";
import { CheckCircle2, RotateCcw, ExternalLink } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function MentorReviewsPage() {
  const { state, reviewProjectTask } = useDemoStore();
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];
  const queue = state.tasks.filter((t) => ["Submitted", "Under Review", "Revision Required"].includes(t.status));

  const [scores, setScores] = useState<Record<string, number>>({});
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({});

  const decide = (taskId: string, decision: "Approved" | "Revision Required" | "Completed") => {
    const score = scores[taskId] ?? 88;
    const fb = feedbacks[taskId] ?? (decision === "Revision Required" ? "Please address mobile edge cases and resubmit." : "Well structured deliverable meeting sprint criteria.");
    reviewProjectTask({
      taskId,
      decision,
      score,
      feedback: fb,
      reviewerName: activeMentor.name,
    });
    toast.success(`Task marked "${decision}" (${score}/100). Student progress & audit log updated!`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Mentor Review Queue ({queue.length})</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Approve deliverables or request revisions. Updates propagate live to the Student Portal and Admin Audit Logs.
        </p>
      </div>

      {queue.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-sm text-slate-500">All submitted tasks have been reviewed!</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {queue.map((t) => (
            <Card key={t.id} className="border-amber-200">
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-indigo-600">{t.key}</span>
                      <StatusBadge status={t.status} />
                      <Badge variant="outline">{t.type}</Badge>
                    </div>
                    <h2 className="text-base font-bold text-navy-900">{t.title}</h2>
                    <p className="text-xs text-slate-500">Submitted by <strong>{t.assigneeName}</strong> · Sprint: {t.sprint}</p>
                  </div>
                  {t.submissionUrl && (
                    <a href={t.submissionUrl} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5" /> Open PR / Link</Button>
                    </a>
                  )}
                </div>

                {t.submissionNote && (
                  <p className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                    <strong>Student Note:</strong> {t.submissionNote}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-3 space-y-1">
                    <Label>Rubric Score (0–100)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={scores[t.id] ?? 88}
                      onChange={(e) => setScores({ ...scores, [t.id]: Number(e.target.value) })}
                    />
                  </div>
                  <div className="sm:col-span-9 space-y-1">
                    <Label>Mentor Feedback</Label>
                    <Textarea
                      className="min-h-[60px]"
                      value={feedbacks[t.id] ?? ""}
                      onChange={(e) => setFeedbacks({ ...feedbacks, [t.id]: e.target.value })}
                      placeholder="Write specific rubric feedback..."
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="teal" size="sm" onClick={() => decide(t.id, "Approved")}>
                    <CheckCircle2 className="h-4 w-4" /> Approve Task
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => decide(t.id, "Revision Required")}>
                    <RotateCcw className="h-4 w-4" /> Request Revision
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
