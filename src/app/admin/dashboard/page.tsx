"use client";

import React from "react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Building2, GraduationCap, Users, Layers, FolderKanban, Wallet, AlertTriangle, ArrowRight } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINRFromPaise, formatDateTime } from "@/lib/utils";

const TRENDS = [
  { month: "Sep", enrollments: 3, completions: 0 },
  { month: "Oct", enrollments: 7, completions: 0 },
  { month: "Nov", enrollments: 10, completions: 1 },
  { month: "Dec", enrollments: 12, completions: 1 },
];

export default function AdminDashboardPage() {
  const { state } = useDemoStore();
  const grossPaise = state.ledger.reduce((a, l) => a + l.amountReceivedPaise, 0);
  const refundPaise = state.ledger.reduce((a, l) => a + l.refundAmountPaise, 0);
  const instAllocPaise = state.ledger.filter((l) => ["Eligible", "Approved", "Settled"].includes(l.settlementStatus)).reduce((a, l) => a + l.institutionAllocationPaise, 0);
  const netCompanyPaise = Math.max(0, grossPaise - refundPaise - instAllocPaise);
  const pendingReviews = state.tasks.filter((t) => ["Submitted", "Under Review"].includes(t.status)).length;
  const openTickets = state.tickets.filter((t) => t.status !== "Resolved").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="danger" className="mb-1">DEMO FIGURES ONLY</Badge>
          <h1 className="text-2xl font-bold text-navy-900">Super Administrator Dashboard</h1>
          <p className="text-sm text-slate-600">Central governance, institutional economics, and live operational alerts.</p>
        </div>
        <Link href="/admin/settings" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
          Configure Pricing & Rules <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Top Entity KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          { icon: Building2, label: "Colleges", value: state.colleges.length },
          { icon: GraduationCap, label: "Students", value: state.students.length },
          { icon: Layers, label: "Active Batches", value: state.batches.length },
          { icon: Users, label: "Mentors", value: state.mentors.length },
          { icon: FolderKanban, label: "Live Projects", value: state.projects.length },
          { icon: AlertTriangle, label: "Pending Reviews", value: pendingReviews },
        ].map((k) => (
          <Card key={k.label}>
            <CardContent className="p-4">
              <p className="text-[11px] text-slate-500 flex items-center gap-1"><k.icon className="h-3.5 w-3.5" /> {k.label}</p>
              <p className="text-2xl font-bold text-navy-900 mt-1">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Financial Economics (Demo Paise Exact) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500 flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> Gross Collections (Demo)</p><p className="text-xl font-bold text-navy-900 mt-1">{formatINRFromPaise(grossPaise)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Refunds Processed</p><p className="text-xl font-bold text-rose-700 mt-1">{formatINRFromPaise(refundPaise)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-slate-500">Eligible Inst. Allocations</p><p className="text-xl font-bold text-indigo-700 mt-1">{formatINRFromPaise(instAllocPaise)}</p></CardContent></Card>
        <Card className="border-teal-200 bg-teal-50/40"><CardContent className="p-4"><p className="text-xs text-teal-800">Company Revenue (after Inst. Alloc)</p><p className="text-xl font-bold text-teal-900 mt-1">{formatINRFromPaise(netCompanyPaise)}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader><CardTitle className="text-sm">Enrollment & Completion Trend (Demo)</CardTitle><CardDescription>Illustrative cohort progression only</CardDescription></CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="enrollments" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Enrollments" />
                <Bar dataKey="completions" fill="#0d9488" radius={[4, 4, 0, 0]} name="Completions" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Operational Alerts & Audit Feed</CardTitle>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-indigo-600 hover:underline">All Logs</Link>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-900">
              {pendingReviews} project submissions waiting in Mentor review queue · {openTickets} open support tickets · {state.inquiries.length} college inquiries.
            </div>
            <div className="divide-y divide-slate-100">
              {state.auditLogs.slice(0, 4).map((a) => (
                <div key={a.id} className="py-2">
                  <p className="font-semibold text-navy-900">{a.action} <span className="font-normal text-slate-500">· {a.actor}</span></p>
                  <p className="text-slate-600">{a.details}</p>
                  <p className="text-[10px] text-slate-400">{formatDateTime(a.timestamp)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
