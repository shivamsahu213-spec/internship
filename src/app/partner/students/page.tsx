"use client";

import React, { useState, useMemo } from "react";
import { Search, Upload, Download } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCSV } from "@/lib/utils";
import { toast } from "sonner";

export default function PartnerStudentsPage() {
  const { state, activeCollege, bulkImportStudents } = useDemoStore();
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const students = useMemo(
    () => state.students.filter((s) => s.collegeId === activeCollege.id),
    [state.students, activeCollege.id]
  );

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.enrollmentRef.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
    const matchDept = dept === "All" || s.department === dept;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchQ && matchDept && matchStatus;
  });

  const handleSampleCsvImport = () => {
    const count = bulkImportStudents(activeCollege.id, [
      { name: "Riya Deshmukh (CSV Demo)", email: "riya.csv@siet.example.edu", department: "CSE", rollNumber: "SIET26CSV01", programSlug: "full-stack-web-development" },
      { name: "Omkar Kale (CSV Demo)", email: "omkar.csv@siet.example.edu", department: "IT", rollNumber: "SIET26CSV02", programSlug: "data-analytics" },
    ]);
    toast.success(`Imported ${count} sample students into ${activeCollege.shortName}.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">{activeCollege.shortName} Students ({students.length})</h1>
          <p className="text-sm text-slate-600 mt-0.5">Strictly scoped to {activeCollege.name}. Other colleges are isolated.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleSampleCsvImport}>
            <Upload className="h-4 w-4" /> Sample CSV Import
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() =>
              downloadCSV(`${activeCollege.shortName}_students.csv`, filtered.map((s) => ({
                Ref: s.enrollmentRef,
                Name: s.name,
                Roll: s.rollNumber,
                Dept: s.department,
                Program: s.programTitle,
                Progress: s.overallProgressPct,
                Score: s.avgScorePct,
                Attendance: s.attendancePct,
                Status: s.status,
              })))
            }
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, roll no, ref..." className="pl-9" />
        </div>
        <Select value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="All">All Departments</option>
          {activeCollege.departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="At Risk">At Risk</option>
          <option value="Completed">Completed</option>
          <option value="Onboarding">Onboarding</option>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Dept / Roll</th>
                <th className="p-3">Program</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Score</th>
                <th className="p-3">Attendance</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <p className="font-semibold text-navy-900">{s.name}</p>
                    <p className="text-[11px] font-mono text-slate-500">{s.enrollmentRef}</p>
                  </td>
                  <td className="p-3 text-xs text-slate-600">{s.department} · {s.rollNumber}</td>
                  <td className="p-3 text-xs text-slate-700">{s.programTitle}</td>
                  <td className="p-3 font-medium">{s.overallProgressPct}%</td>
                  <td className="p-3 font-medium">{s.avgScorePct}%</td>
                  <td className="p-3 font-medium">{s.attendancePct}%</td>
                  <td className="p-3"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
