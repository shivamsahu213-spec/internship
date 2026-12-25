"use client";

import React from "react";
import { Star } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default function StudentFeedbackPage() {
  const { state, activeStudent } = useDemoStore();
  const mine = state.feedbacks.filter((f) => f.studentId === activeStudent.id);
  const items = mine.length ? mine : state.feedbacks;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Mentor Feedback</h1>
        <p className="text-sm text-slate-600 mt-0.5">Individual review notes and growth pointers from your assigned mentors.</p>
      </div>
      <div className="space-y-3">
        {items.map((f) => (
          <Card key={f.id}>
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-navy-900">{f.context}</p>
                  <p className="text-xs text-slate-500">By {f.mentorName} · {formatDate(f.createdAt)}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> {f.rating}/5
                </span>
              </div>
              <p className="text-sm text-slate-700">{f.comment}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
