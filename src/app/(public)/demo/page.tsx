"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Users,
  Shield,
  Map,
  FolderKanban,
  Award,
  Globe,
  RotateCcw,
  FlaskConical,
  CheckCircle2,
} from "lucide-react";
import { isDemoMode } from "@/lib/config";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const LAUNCHER_CARDS = [
  {
    title: "Public Website",
    href: "/",
    icon: Globe,
    badge: "Step 1 · 1 min",
    desc: "Positioning, 20 configurable domains, fee transparency & honest governance.",
    color: "text-slate-700 bg-slate-100",
  },
  {
    title: "College Principal Portal",
    href: "/partner/dashboard",
    icon: Building2,
    badge: "Step 2 · Priority",
    desc: "SIET analytics, student isolation, QR registration, CSV import & partnership ledger.",
    color: "text-indigo-700 bg-indigo-50",
  },
  {
    title: "Student Dashboard",
    href: "/student/dashboard",
    icon: GraduationCap,
    badge: "Step 3 · Mobile-First",
    desc: "Aarav Kulkarni's workspace, progress, deadlines, lectures & bottom mobile nav.",
    color: "text-teal-700 bg-teal-50",
  },
  {
    title: "6-Month Learning Roadmap",
    href: "/student/roadmap",
    icon: Map,
    badge: "Step 4 · Unlocking",
    desc: "Prerequisite-gated stages. Pass Round 2 quiz to auto-unlock Month 3 live!",
    color: "text-sky-700 bg-sky-50",
  },
  {
    title: "Partner SaaS Sandbox Live Project Workspace",
    href: "/student/projects",
    icon: FolderKanban,
    badge: "Step 5 · Sandbox",
    desc: "Kanban & list views with synthetic tasks, PR submission & comments.",
    color: "text-emerald-700 bg-emerald-50",
  },
  {
    title: "Mentor Review Portal",
    href: "/mentor/reviews",
    icon: Users,
    badge: "Step 6 · Connected",
    desc: "Approve submitted tasks, request revisions, schedule lectures & mark attendance.",
    color: "text-amber-700 bg-amber-50",
  },
  {
    title: "Super Admin Portal",
    href: "/admin/dashboard",
    icon: Shield,
    badge: "Step 7 · Governance",
    desc: "Platform metrics, colleges, pricing config, ledger settlement & immutable audit logs.",
    color: "text-rose-700 bg-rose-50",
  },
  {
    title: "Sample Certificate & Verification",
    href: "/verify-certificate?id=CSC-DEMO-2026-0001",
    icon: Award,
    badge: "Step 8 · Trust",
    desc: "Verify watermarked SAMPLE certificate with QR code and revocation status.",
    color: "text-purple-700 bg-purple-50",
  },
];

export default function DemoLauncherPage() {
  const { resetDemoData } = useDemoStore();
  const [confirming, setConfirming] = useState(false);

  if (!isDemoMode()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-navy-900">Demo Launcher Disabled</h1>
        <p className="mt-2 text-sm text-slate-600">
          This route is strictly unavailable when running in Production Mode.
        </p>
        <Link href="/" className="inline-block mt-4">
          <Button variant="primary">Return Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <Badge variant="teal" className="mb-2">
            <FlaskConical className="h-3 w-3 mr-1" /> Authorized Presentation Mode Only
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-navy-900">
            5–7 Minute Principal Presentation Launcher
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Navigate seamlessly across all connected role workspaces using fictional seeded data. Actions performed in one portal immediately reflect in the others.
          </p>
        </div>

        <div className="shrink-0">
          {!confirming ? (
            <Button variant="outline" onClick={() => setConfirming(true)}>
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </Button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-medium text-rose-700">Confirm reset?</span>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  resetDemoData();
                  setConfirming(false);
                  toast.success("All demonstration data restored.");
                }}
              >
                Yes
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                No
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LAUNCHER_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href} className="group">
              <Card className="h-full transition-all hover:border-indigo-300 hover:shadow-md">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {card.badge}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-navy-900 group-hover:text-indigo-600 transition-colors">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 flex-1 leading-relaxed">
                    {card.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                    Open Workspace <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="mt-8 border-indigo-200 bg-indigo-50/50">
        <CardContent className="p-5">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Suggested Live Walkthrough Script</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs text-slate-700">
            <p className="flex gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Connected Assessment Unlock:</strong> Open Student → Assessments → pass Round 2 Quiz (60%+) → switch to Roadmap to watch Month 3 unlock automatically.</span>
            </p>
            <p className="flex gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Connected Project Review:</strong> Submit task <code>CQR-101</code> in Student → Projects → switch to Mentor → Reviews → approve it and watch student score & audit log update.</span>
            </p>
            <p className="flex gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Tenant Isolation Preview:</strong> Open Partner Portal → notice only SIET students & ledger entries appear (DVCE/NST rows remain strictly hidden).</span>
            </p>
            <p className="flex gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span><strong>Security Note:</strong> Notice Partner, Mentor & Admin login URLs are hidden from normal public navigation. Real security relies on server auth + PostgreSQL RLS.</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
