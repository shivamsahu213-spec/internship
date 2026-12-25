"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";

export default function AdminProjectsPage() {
  const { state } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Active Live Projects (Sandbox)</h1>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.projects.map((p) => (
          <Card key={p.id}>
            <CardContent className="p-5 space-y-2.5">
              <div className="flex justify-between"><Badge variant="teal">{p.category}</Badge><StatusBadge status={p.status} /></div>
              <h2 className="text-base font-bold text-navy-900">{p.name}</h2>
              <p className="text-xs text-slate-600">{p.description}</p>
              <p className="text-xs text-slate-500">PM: {p.projectManager} · Sprint: {p.currentSprint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
