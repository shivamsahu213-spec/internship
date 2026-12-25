"use client";

import React from "react";
import { FileDown } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";

export default function AdminReportsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Platform Reports & Exports</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5 space-y-3"><h2 className="font-bold text-sm">All Students CSV</h2><Button variant="primary" size="sm" onClick={() => downloadCSV("all_students_demo.csv", state.students.map((s) => ({ Ref: s.enrollmentRef, Name: s.name, College: s.collegeName, Program: s.programTitle, Progress: s.overallProgressPct, Score: s.avgScorePct, Attendance: s.attendancePct, Status: s.status })))}><FileDown className="h-4 w-4" /> Export</Button></CardContent></Card>
        <Card><CardContent className="p-5 space-y-3"><h2 className="font-bold text-sm">Partnership Ledger CSV</h2><Button variant="outline" size="sm" onClick={() => downloadCSV("master_ledger_demo.csv", state.ledger.map((l) => ({ Ref: l.transactionRef, College: l.collegeName, Fee: formatINRFromPaise(l.programFeePaise), InstAlloc: formatINRFromPaise(l.institutionAllocationPaise), Status: l.settlementStatus })))}><FileDown className="h-4 w-4" /> Export</Button></CardContent></Card>
        <Card><CardContent className="p-5 space-y-3"><h2 className="font-bold text-sm">Audit Logs CSV</h2><Button variant="outline" size="sm" onClick={() => downloadCSV("audit_logs_demo.csv", state.auditLogs.map((a) => ({ Timestamp: a.timestamp, Actor: a.actor, Role: a.role, Action: a.action, Entity: a.entity, Details: a.details })))}><FileDown className="h-4 w-4" /> Export</Button></CardContent></Card>
      </div>
    </div>
  );
}
