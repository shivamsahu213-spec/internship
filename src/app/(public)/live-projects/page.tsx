"use client";

import Link from "next/link";
import { ArrowRight, ShieldAlert, GitPullRequest, FolderKanban } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";

export default function LiveProjectsPage() {
  const { state } = useDemoStore();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Hands-On Exposure</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">Supervised Live Projects & Sandbox Workspaces</h1>
        <p className="mt-2 text-base text-slate-600 max-w-3xl">
          During Months 4 and 5, students join structured sprint teams modeled on Jira, Linear, and GitHub Projects — tackling real product workflows using synthetic datasets.
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex gap-3 text-sm text-amber-900">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
        <div>
          <p className="font-semibold">Strict Sandbox Isolation Policy</p>
          <p className="text-xs mt-0.5 text-amber-800">
            All CafeQR, Android waiter app, POS billing, and CynoStack assignments run inside authorized sandbox repositories with synthetic records. Students never receive live production secrets or customer PII.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {state.projects.map((proj) => {
          const tasks = state.tasks.filter((t) => t.projectId === proj.id);
          return (
            <Card key={proj.id}>
              <CardContent className="p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant="teal">{proj.category}</Badge>
                      <StatusBadge status={proj.status} />
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">{proj.name}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{proj.clientContext} · PM: {proj.projectManager}</p>
                  </div>
                  <Link href="/student/projects">
                    <Button variant="outline" size="sm">
                      <FolderKanban className="h-4 w-4" /> Preview Kanban Board
                    </Button>
                  </Link>
                </div>

                <p className="text-sm text-slate-600">{proj.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {proj.techStack.map((t) => (
                    <Badge key={t} variant="secondary">{t}</Badge>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                    <GitPullRequest className="h-3.5 w-3.5" /> Example Sprint Tasks ({tasks.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {tasks.slice(0, 6).map((t) => (
                      <div key={t.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-mono text-indigo-600">{t.key}</span>
                          <p className="text-sm font-medium text-slate-900 truncate">{t.title}</p>
                          <p className="text-xs text-slate-500">{t.type} · {t.priority}</p>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-center pt-2">
        <Link href="/apply">
          <Button variant="primary" size="lg">Apply to Join Next Cohort <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      </div>
    </div>
  );
}
