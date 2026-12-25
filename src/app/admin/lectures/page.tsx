"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/utils";

export default function AdminLecturesPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Guest Lectures Schedule</h1>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.lectures.map((l) => (
          <Card key={l.id}>
            <CardContent className="p-4 space-y-1">
              <div className="flex justify-between"><p className="font-bold text-sm text-navy-900">{l.title}</p><StatusBadge status={l.status} /></div>
              <p className="text-xs text-slate-500">{l.speaker} · {formatDateTime(l.scheduledAt)}</p>
              <p className="text-xs text-slate-600">Batches: {l.batchCodes.join(", ")}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
