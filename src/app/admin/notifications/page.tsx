"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AdminNotificationsPage() {
  const { state, addAnnouncement } = useDemoStore();
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState<"All" | "Students" | "Colleges" | "Mentors">("All");
  const [body, setBody] = useState("");

  return (
    <div className="space-y-5 max-w-4xl">
      <h1 className="text-2xl font-bold text-navy-900">Notifications & Broadcasts</h1>
      <Card>
        <CardHeader><CardTitle className="text-sm">Send Platform Announcement</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1"><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div className="space-y-1"><Label>Audience</Label><Select value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)}><option value="All">All</option><option value="Students">Students</option><option value="Colleges">Colleges</option><option value="Mentors">Mentors</option></Select></div>
          </div>
          <div className="space-y-1"><Label>Body</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <Button variant="primary" size="sm" onClick={() => { if (!title || !body) return; addAnnouncement({ title, body, audience, author: "Super Admin (Demo)", priority: "Important" }); setTitle(""); setBody(""); toast.success("Broadcast published."); }}>Publish</Button>
        </CardContent>
      </Card>
      <div className="space-y-2.5">
        {state.announcements.map((a) => (
          <Card key={a.id}><CardContent className="p-4 flex justify-between gap-2"><div><p className="text-sm font-bold text-navy-900">{a.title}</p><p className="text-xs text-slate-600">{a.body}</p></div><Badge variant="indigo">{a.audience}</Badge></CardContent></Card>
        ))}
      </div>
    </div>
  );
}
