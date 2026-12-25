"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { formatINRFromPaise, formatDateTime } from "@/lib/utils";

interface AdminOverview {
  counts: {
    colleges: number;
    students: number;
    mentors: number;
    programs: number;
    batches: number;
    projects: number;
    applications: number;
    paidStudents: number;
    unpaidStudents: number;
    partiallyPaidStudents: number;
    activeEnrollments: number;
    pendingEnrollments: number;
  };
  financialsPaise: {
    verifiedCollectionsPaise: number;
    outstandingFeesPaise: number;
    discountsPaise: number;
    waiversPaise: number;
    refundsPaise: number;
    eligibleInstAllocPaise: number;
    settledInstAllocPaise: number;
    pendingInstAllocPaise: number;
    companyRevenueAfterInstAllocPaise: number;
  };
  auditLogs: { id: string; action: string; entity_type: string; entity_id: string | null; actor_role: string | null; created_at: string }[];
  colleges: { id: string; name: string; code: string; status: string }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/portal/admin")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Unable to load admin overview.");
        setData(j);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading live Supabase metrics...</div>;
  if (error || !data) return <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">{error}</div>;

  const { counts, financialsPaise: fin } = data;
  const checklist = [
    { label: "Programs configured in catalog", done: counts.programs > 0, href: "/admin/programs" },
    { label: "Partner college onboarded", done: counts.colleges > 0, href: "/admin/colleges" },
    { label: "Mentor appointed & assigned", done: counts.mentors > 0, href: "/admin/mentors" },
    { label: "First batch scheduled", done: counts.batches > 0, href: "/admin/batches" },
    { label: "Student registered & verified", done: counts.students > 0, href: "/admin/students" },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Operations Control Center</p>
          <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Administrator Dashboard</h1>
          <p className="text-xs text-[#556577]">All counts and financial totals are derived strictly from live Supabase records.</p>
        </div>
        <Link href="/admin/students" className="inline-flex h-9 items-center rounded-md bg-[#10243A] px-4 text-xs font-medium text-white">
          Manage Students
        </Link>
      </div>

      {/* Entity Counts */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          ["Colleges", counts.colleges],
          ["Students", counts.students],
          ["Mentors", counts.mentors],
          ["Programs", counts.programs],
          ["Batches", counts.batches],
          ["Pending Activations", counts.pendingEnrollments],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-lg border border-[#DCE2E8] bg-white p-4">
            <p className="text-xs text-[#556577]">{label}</p>
            <p className="text-2xl font-semibold text-[#10243A] mt-1">{val}</p>
          </div>
        ))}
      </div>

      {/* Verified Financial Totals */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Verified Collections</p><p className="text-lg font-semibold text-[#10243A] mt-1">{formatINRFromPaise(fin.verifiedCollectionsPaise)}</p></div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Outstanding Fees</p><p className="text-lg font-semibold text-amber-800 mt-1">{formatINRFromPaise(fin.outstandingFeesPaise)}</p></div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Refunds</p><p className="text-lg font-semibold text-rose-700 mt-1">{formatINRFromPaise(fin.refundsPaise)}</p></div>
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-4"><p className="text-xs text-[#556577]">Eligible Inst. Alloc</p><p className="text-lg font-semibold text-[#10243A] mt-1">{formatINRFromPaise(fin.eligibleInstAllocPaise)}</p></div>
        <div className="rounded-lg border border-[#137F78]/30 bg-[#EDF7F6] p-4 col-span-2 lg:col-span-1"><p className="text-xs text-[#0f6862]">Company Revenue (after Inst. Alloc)</p><p className="text-lg font-semibold text-[#10243A] mt-1">{formatINRFromPaise(fin.companyRevenueAfterInstAllocPaise)}</p></div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#10243A]">Organization Onboarding Checklist</h2>
          <ul className="space-y-2.5 text-sm">
            {checklist.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="flex items-center gap-2.5 text-[#25364A] hover:text-[#137F78]">
                  {item.done ? <CheckCircle2 className="h-4 w-4 text-[#137F78] shrink-0" /> : <Circle className="h-4 w-4 text-slate-300 shrink-0" />}
                  <span className={item.done ? "line-through opacity-70" : ""}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-7 rounded-lg border border-[#DCE2E8] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#10243A]">Recent Audit Activity</h2>
            <Link href="/admin/audit-logs" className="text-xs text-[#137F78] hover:underline">View All</Link>
          </div>
          {data.auditLogs.length === 0 ? (
            <p className="text-sm text-[#556577] py-4">No administrative events recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#DCE2E8] text-xs">
              {data.auditLogs.map((a) => (
                <li key={a.id} className="py-2 flex items-center justify-between gap-2">
                  <span><strong className="font-mono text-[#10243A]">{a.action}</strong> · {a.entity_type} {a.entity_id ? `(${a.entity_id})` : ""}</span>
                  <span className="text-[#556577] whitespace-nowrap">{formatDateTime(a.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
