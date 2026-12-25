"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import type { ProgramStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminProgramsPage() {
  const { state, updateProgramStatus } = useDemoStore();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Configurable Programs ({state.programs.length})</h1>
        <p className="text-sm text-slate-600 mt-0.5">Change lifecycle statuses live across the public catalog without code changes.</p>
      </div>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Program</th><th className="p-3">Track</th><th className="p-3">Curriculum</th><th className="p-3">Fee</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.programs.map((p) => (
                <tr key={p.id}>
                  <td className="p-3"><p className="font-semibold text-navy-900">{p.title}</p><p className="text-xs text-slate-500">{p.category}</p></td>
                  <td className="p-3"><Badge variant={p.isTechnical ? "indigo" : "teal"}>{p.isTechnical ? "Technical" : "Non-Tech"}</Badge></td>
                  <td className="p-3 text-xs">{p.hasDetailedCurriculum ? "6 Seeded Modules" : "Roadmap Only"}</td>
                  <td className="p-3 text-xs font-medium">{formatINRFromPaise(p.feePaise)}</td>
                  <td className="p-3">
                    <Select
                      className="h-8 text-xs w-40"
                      value={p.status}
                      onChange={(e) => {
                        updateProgramStatus(p.id, e.target.value as ProgramStatus);
                        toast.success(`${p.title} set to ${e.target.value}.`);
                      }}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Coming Soon">Coming Soon</option>
                      <option value="Enrollment Open">Enrollment Open</option>
                      <option value="Active">Active</option>
                      <option value="Archived">Archived</option>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
