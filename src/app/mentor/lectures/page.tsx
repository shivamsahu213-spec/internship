"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function MentorLecturesPage() {
  const { state, addLecture } = useDemoStore();
  const activeMentor = state.mentors.find((m) => m.id === state.activeMentorId) ?? state.mentors[0];
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2027-01-12T15:00");

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Guest Lectures & Scheduling</h1>
      <Card>
        <CardHeader><CardTitle className="text-sm">Schedule New Session</CardTitle></CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full space-y-1"><Label>Lecture Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Debugging Next.js Hydration" /></div>
          <div className="w-full sm:w-56 space-y-1"><Label>Date & Time</Label><Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <Button
            variant="primary"
            onClick={() => {
              if (!title.trim()) return;
              addLecture({
                title,
                description: "Scheduled mentor live session.",
                speaker: activeMentor.name,
                speakerOrg: "SynoStack Campus (Demo)",
                scheduledAt: new Date(date).toISOString(),
                durationMinutes: 60,
                programSlugs: ["full-stack-web-development"],
                batchCodes: ["FS-2026-B1"],
                meetingUrl: "https://meet.example.com/synostack-session",
                status: "Scheduled",
              });
              setTitle("");
              toast.success("Guest lecture scheduled!");
            }}
          >
            Schedule
          </Button>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.lectures.map((l) => (
          <Card key={l.id}><CardContent className="p-4 space-y-1"><div className="flex justify-between"><p className="text-sm font-bold text-navy-900">{l.title}</p><StatusBadge status={l.status} /></div><p className="text-xs text-slate-500">{l.speaker} · {formatDateTime(l.scheduledAt)}</p></CardContent></Card>
        ))}
      </div>
    </div>
  );
}
