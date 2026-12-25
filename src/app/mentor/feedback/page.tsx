"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default function MentorFeedbackPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Submitted Mentor Feedback</h1>
      <div className="space-y-3">
        {state.feedbacks.map((f) => (
          <Card key={f.id}>
            <CardContent className="p-4 space-y-1">
              <p className="text-sm font-bold text-navy-900">{f.studentName} · <span className="text-indigo-600 font-medium">{f.context}</span></p>
              <p className="text-xs text-slate-600">{f.comment}</p>
              <p className="text-[11px] text-slate-400">Rating: {f.rating}/5 · {formatDate(f.createdAt)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
