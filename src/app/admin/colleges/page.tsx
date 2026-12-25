"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/misc";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminCollegesPage() {
  const { state, addCollege, setActiveCollegeId } = useDemoStore();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [city, setCity] = useState("");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Partner Colleges & Inquiries</h1>

      <Card>
        <CardHeader><CardTitle className="text-sm">Add Partner Institution</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2 space-y-1"><Label>College Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Vishwakarma Tech College" /></div>
          <div className="space-y-1"><Label>Code</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="VTC2027" /></div>
          <Button
            variant="primary"
            onClick={() => {
              if (!name.trim() || !code.trim()) return;
              addCollege({
                name,
                shortName: code.replace(/\d+/g, "") || "NEW",
                code: code.toUpperCase(),
                city: city || "Pune",
                state: "Maharashtra",
                principalName: "Principal (Pending)",
                principalEmail: "principal@newcollege.example.edu",
                coordinatorName: "Coordinator (Pending)",
                coordinatorEmail: "tpo@newcollege.example.edu",
                partnershipStatus: "Onboarding",
                agreementRef: `MOU-DEMO-${code.toUpperCase()}`,
                agreementValidUntil: "2028-06-30",
                institutionAllocationPaise: state.settings.institutionAllocationPaise,
                departments: ["CSE", "IT", "ECE"],
              });
              setName(""); setCode(""); setCity("");
              toast.success("Partner college added.");
            }}
          >
            <Plus className="h-4 w-4" /> Add College
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Institution</th><th className="p-3">Code</th><th className="p-3">MOU Ref</th><th className="p-3">Alloc / Student</th><th className="p-3">Status</th><th className="p-3">Demo View</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.colleges.map((c) => (
                <tr key={c.id}>
                  <td className="p-3"><p className="font-semibold text-navy-900">{c.name}</p><p className="text-xs text-slate-500">{c.city}, {c.state}</p></td>
                  <td className="p-3 font-mono text-xs text-indigo-600">{c.code}</td>
                  <td className="p-3 font-mono text-xs">{c.agreementRef}</td>
                  <td className="p-3 font-medium">{formatINRFromPaise(c.institutionAllocationPaise)}</td>
                  <td className="p-3"><StatusBadge status={c.partnershipStatus} /></td>
                  <td className="p-3"><Button variant="outline" size="sm" onClick={() => { setActiveCollegeId(c.id); toast.success(`Partner Portal switched to ${c.shortName}.`); }}>Scope Partner</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Incoming Partnership Inquiries ({state.inquiries.length})</CardTitle></CardHeader>
        <CardContent className="divide-y divide-slate-100 text-xs">
          {state.inquiries.map((inq) => (
            <div key={inq.id} className="py-3 space-y-0.5">
              <p className="font-bold text-navy-900 text-sm">{inq.collegeName} — <span className="font-normal text-slate-600">{inq.contactName} ({inq.designation})</span></p>
              <p className="text-slate-600">{inq.email} · {inq.city} · Est. {inq.estimatedStudents} students</p>
              <p className="text-slate-500">{inq.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
