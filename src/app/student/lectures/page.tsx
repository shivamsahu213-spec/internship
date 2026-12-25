"use client";

import React from "react";
import { Calendar, ExternalLink, Video } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/utils";

export default function StudentLecturesPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Guest Lectures & Live Sessions</h1>
        <p className="text-sm text-slate-600 mt-0.5">Industry speaker sessions, meeting links, and session resources.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {state.lectures.map((l) => (
          <Card key={l.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={l.status} />
                <Badge variant="outline">{l.durationMinutes} min</Badge>
              </div>
              <div>
                <h2 className="text-base font-bold text-navy-900">{l.title}</h2>
                <p className="text-xs text-indigo-600 font-medium mt-0.5">{l.speaker} · {l.speakerOrg}</p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{l.description}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {formatDateTime(l.scheduledAt)}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a href={l.meetingUrl} target="_blank" rel="noreferrer">
                  <Button variant={l.status === "Scheduled" ? "primary" : "outline"} size="sm">
                    <Video className="h-3.5 w-3.5" /> {l.status === "Scheduled" ? "Join Demo Link" : "View Recording Placeholder"}
                  </Button>
                </a>
                {l.resourceLabel && (
                  <Badge variant="secondary" className="py-1.5"><ExternalLink className="h-3 w-3 mr-1" /> {l.resourceLabel}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
