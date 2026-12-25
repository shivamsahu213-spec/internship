"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, UserPlus, Upload, X, CheckCircle2 } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { toast } from "sonner";

export default function AdminStudentsPage() {
  const { state, registerDemoStudent } = useDemoStore();
  const [q, setQ] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);

  const [newStu, setNewStu] = useState({
    name: "",
    email: "",
    phone: "",
    collegeCode: "SIET2026",
    department: "CSE",
    semester: "Sem 6",
    programSlug: "full-stack-web-development",
  });

  const rows = state.students.filter((s) => {
    const matchQ =
      !q ||
      s.name.toLowerCase().includes(q.toLowerCase()) ||
      s.collegeName.toLowerCase().includes(q.toLowerCase()) ||
      s.enrollmentRef.toLowerCase().includes(q.toLowerCase());
    const matchCol = collegeFilter === "All" || s.collegeId === collegeFilter;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchQ && matchCol && matchStatus;
  });

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const created = registerDemoStudent(newStu);
    setAddOpen(false);
    setNewStu({ name: "", email: "", phone: "", collegeCode: "SIET2026", department: "CSE", semester: "Sem 6", programSlug: "full-stack-web-development" });
    toast.success(`Student ${created.name} created (${created.enrollmentRef}) as Pending Activation.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Student Enrollment Management ({state.students.length})</h1>
          <p className="text-sm text-slate-600 mt-0.5">Separate lifecycle tracking for Account, Payment, and Enrollment status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/students/bulk">
            <Button variant="outline" size="sm"><Upload className="h-4 w-4" /> Bulk CSV Import</Button>
          </Link>
          <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add Student
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 bg-white p-3.5 rounded-xl border border-slate-200">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student, ref or college..." className="pl-9" />
        </div>
        <Select value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)}>
          <option value="All">All Colleges</option>
          {state.colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Enrollment Statuses</option>
          <option value="Active">Active</option>
          <option value="Onboarding">Onboarding / Pending Activation</option>
          <option value="At Risk">At Risk</option>
          <option value="Completed">Completed</option>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">College & Dept</th>
                <th className="p-3">Program / Batch</th>
                <th className="p-3">Payment Status</th>
                <th className="p-3">Enrollment Status</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="p-3">
                    <p className="font-semibold text-navy-900">{s.name}</p>
                    <p className="text-[11px] font-mono text-slate-500">{s.enrollmentRef}</p>
                  </td>
                  <td className="p-3 text-xs text-slate-600">{s.collegeName}<br /><span className="text-slate-400">{s.department} · {s.semester}</span></td>
                  <td className="p-3 text-xs">{s.programTitle}<br /><span className="font-mono text-slate-400">{s.batchCode}</span></td>
                  <td className="p-3"><StatusBadge status={s.paymentStatus === "Demo Paid" ? "Paid" : s.paymentStatus} /></td>
                  <td className="p-3"><StatusBadge status={s.status === "Onboarding" ? "Pending" : s.status} /></td>
                  <td className="p-3 text-xs">{s.overallProgressPct}% · Att {s.attendancePct}%</td>
                  <td className="p-3">
                    <Link href="/admin/payments">
                      <Button variant="outline" size="sm">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Manage
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Add & Invite Student</h2>
                <p className="text-xs text-slate-500">Creates student as Pending Activation. Never sends plaintext passwords.</p>
              </div>
              <button onClick={() => setAddOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddStudent} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Full Name *</Label><Input required value={newStu.name} onChange={(e) => setNewStu({ ...newStu, name: e.target.value })} /></div>
                <div className="space-y-1"><Label>Email *</Label><Input required type="email" value={newStu.email} onChange={(e) => setNewStu({ ...newStu, email: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1"><Label>Phone *</Label><Input required value={newStu.phone} onChange={(e) => setNewStu({ ...newStu, phone: e.target.value })} /></div>
                <div className="space-y-1">
                  <Label>College Code</Label>
                  <Select value={newStu.collegeCode} onChange={(e) => setNewStu({ ...newStu, collegeCode: e.target.value })}>
                    {state.colleges.map((c) => <option key={c.id} value={c.code}>{c.shortName} ({c.code})</option>)}
                  </Select>
                </div>
                <div className="space-y-1"><Label>Department</Label><Input value={newStu.department} onChange={(e) => setNewStu({ ...newStu, department: e.target.value })} /></div>
              </div>
              <div className="space-y-1">
                <Label>Internship Program</Label>
                <Select value={newStu.programSlug} onChange={(e) => setNewStu({ ...newStu, programSlug: e.target.value })}>
                  {state.programs.map((p) => <option key={p.id} value={p.slug}>{p.title}</option>)}
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Create & Send Invite</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
