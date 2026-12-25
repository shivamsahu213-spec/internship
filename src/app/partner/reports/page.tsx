"use client";

import React from "react";
import { FileDown } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { downloadCSV, formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function PartnerReportsPage() {
  const { state, activeCollege } = useDemoStore();
  const students = state.students.filter((s) => s.collegeId === activeCollege.id);
  const ledger = state.ledger.filter((l) => l.collegeId === activeCollege.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Downloadable Reports</h1>
        <p className="text-sm text-slate-600 mt-0.5">Export authorized {activeCollege.shortName} snapshots for academic reviews and internal governance.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="font-bold text-navy-900 text-sm">Student Performance Report</h2>
            <p className="text-xs text-slate-600">Progress, assessment averages, attendance, and risk flags for {students.length} students.</p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                downloadCSV(`${activeCollege.shortName}_performance.csv`, students.map((s) => ({
                  Name: s.name, Roll: s.rollNumber, Dept: s.department, Program: s.programTitle, Progress: s.overallProgressPct, Score: s.avgScorePct, Attendance: s.attendancePct, Status: s.status,
                })));
                toast.success("Downloaded performance CSV.");
              }}
            >
              <FileDown className="h-4 w-4" /> Download CSV
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="font-bold text-navy-900 text-sm">Attendance Audit Report</h2>
            <p className="text-xs text-slate-600">Current session attendance percentages vs 75% certification benchmark.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                downloadCSV(`${activeCollege.shortName}_attendance.csv`, students.map((s) => ({
                  Name: s.name, Batch: s.batchCode, AttendancePct: s.attendancePct, Eligible: s.attendancePct >= 75 ? "Yes" : "No",
                })));
                toast.success("Downloaded attendance CSV.");
              }}
            >
              <FileDown className="h-4 w-4" /> Download CSV
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="font-bold text-navy-900 text-sm">Institutional Ledger Export</h2>
            <p className="text-xs text-slate-600">Accounting-style DEMO settlement history under {activeCollege.agreementRef}.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                downloadCSV(`${activeCollege.shortName}_ledger_demo.csv`, ledger.map((l) => ({
                  Ref: l.transactionRef, Student: l.studentName, Fee: formatINRFromPaise(l.programFeePaise), InstitutionAlloc: formatINRFromPaise(l.institutionAllocationPaise), Eligibility: l.eligibilityStatus, Status: l.settlementStatus,
                })));
                toast.success("Downloaded ledger CSV.");
              }}
            >
              <FileDown className="h-4 w-4" /> Download CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
