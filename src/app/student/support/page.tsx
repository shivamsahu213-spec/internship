"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function StudentSupportPage() {
  const { state, activeStudent, addTicket } = useDemoStore();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<"Technical" | "Curriculum" | "Attendance" | "Certificate" | "General">("Technical");
  const [message, setMessage] = useState("");
  const tickets = state.tickets.filter((t) => t.studentId === activeStudent.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addTicket({
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      collegeName: activeStudent.collegeName,
      subject,
      category,
      priority: "Medium",
      message,
    });
    setSubject("");
    setMessage("");
    toast.success("Support ticket raised.");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Support Desk</h1>
        <p className="text-sm text-slate-600 mt-0.5">Raise curriculum, sandbox, or attendance queries directly to your team.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">New Support Request</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1"><Label>Subject</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="Brief summary..." /></div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                  <option value="Technical">Technical</option>
                  <option value="Curriculum">Curriculum</option>
                  <option value="Attendance">Attendance</option>
                  <option value="Certificate">Certificate</option>
                  <option value="General">General</option>
                </Select>
              </div>
            </div>
            <div className="space-y-1"><Label>Details</Label><Textarea value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Describe your issue..." /></div>
            <Button type="submit" variant="primary" size="sm">Submit Ticket</Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {tickets.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-navy-900">{t.subject}</p>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-xs text-slate-600">{t.message}</p>
              <p className="text-[11px] text-slate-400">{t.category} · {formatDate(t.createdAt)}</p>
              {t.reply && <p className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-700 mt-1"><strong>Reply:</strong> {t.reply}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
