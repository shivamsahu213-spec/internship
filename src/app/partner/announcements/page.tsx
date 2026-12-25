"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function PartnerAnnouncementsPage() {
  const { state, activeCollege, addAnnouncement } = useDemoStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const list = state.announcements.filter((a) => a.audience === "All" || a.audience === "Colleges" || a.collegeId === activeCollege.id);

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Campus Announcements</h1>
        <p className="text-sm text-slate-600 mt-0.5">Broadcast notices to {activeCollege.shortName} coordinators and students.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">Post Institutional Notice</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1"><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Internal review scheduled Friday" /></div>
          <div className="space-y-1"><Label>Message</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Details..." /></div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (!title.trim() || !body.trim()) return;
              addAnnouncement({ title, body, audience: "Colleges", collegeId: activeCollege.id, author: activeCollege.coordinatorName, priority: "Normal" });
              setTitle(""); setBody("");
              toast.success("Announcement posted.");
            }}
          >
            Publish Notice
          </Button>
        </CardContent>
      </Card>
      <div className="space-y-3">
        {list.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-4 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-navy-900">{a.title}</p>
                <Badge variant={a.priority === "Important" ? "warning" : "secondary"}>{a.priority}</Badge>
              </div>
              <p className="text-xs text-slate-600">{a.body}</p>
              <p className="text-[11px] text-slate-400">{a.author} · {formatDate(a.createdAt)}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
