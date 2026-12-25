"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const { state, updateSettings } = useDemoStore();
  const [feeRupees, setFeeRupees] = useState(state.settings.defaultFeePaise / 100);
  const [companyRupees, setCompanyRupees] = useState(state.settings.companyAllocationPaise / 100);
  const [instRupees, setInstRupees] = useState(state.settings.institutionAllocationPaise / 100);
  const [duration, setDuration] = useState(state.settings.defaultDurationMonths);
  const [minAtt, setMinAtt] = useState(state.settings.minAttendanceForCertificate);
  const [minScore, setMinScore] = useState(state.settings.minAvgScoreForCertificate);

  const handleSave = () => {
    if (companyRupees + instRupees !== feeRupees) {
      toast.error("Company + Institution allocation must equal Total Program Fee.");
      return;
    }
    updateSettings({
      defaultFeePaise: Math.round(feeRupees * 100),
      companyAllocationPaise: Math.round(companyRupees * 100),
      institutionAllocationPaise: Math.round(instRupees * 100),
      defaultDurationMonths: duration,
      minAttendanceForCertificate: minAtt,
      minAvgScoreForCertificate: minScore,
    });
    toast.success("Platform settings updated across public site & portals!");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Platform Settings & Feature Flags</h1>
        <p className="text-sm text-slate-600 mt-0.5">Configure pricing splits, program duration, certificate rules, and integration flags.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configurable Pricing & Allocation Model</CardTitle>
          <CardDescription>Stored as exact integer paise in PostgreSQL. Current total: {formatINRFromPaise(state.settings.defaultFeePaise)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1"><Label>Total Fee (INR)</Label><Input type="number" value={feeRupees} onChange={(e) => setFeeRupees(Number(e.target.value))} /></div>
            <div className="space-y-1"><Label>Company Allocation (INR)</Label><Input type="number" value={companyRupees} onChange={(e) => setCompanyRupees(Number(e.target.value))} /></div>
            <div className="space-y-1"><Label>Institution MOU Alloc (INR)</Label><Input type="number" value={instRupees} onChange={(e) => setInstRupees(Number(e.target.value))} /></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1"><Label>Duration (Months)</Label><Input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} /></div>
            <div className="space-y-1"><Label>Cert Min Attendance (%)</Label><Input type="number" value={minAtt} onChange={(e) => setMinAtt(Number(e.target.value))} /></div>
            <div className="space-y-1"><Label>Cert Min Avg Score (%)</Label><Input type="number" value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} /></div>
          </div>
          <Button variant="primary" onClick={handleSave}>Save Pricing & Governance Rules</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Integration Feature Flags</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {[
            { label: "Live Razorpay Payments", note: "Disabled until legal & webhook verification approval.", active: state.settings.paymentsEnabled },
            { label: "Judge0 Isolated Code Sandbox", note: "Prevents running untrusted code on Vercel server.", active: state.settings.judge0Enabled },
            { label: "Optional AI Assistant Adapter", note: "No paid AI API required in Demo Mode.", active: state.settings.aiAssistantEnabled },
          ].map((f) => (
            <div key={f.label} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
              <div><p className="font-semibold text-navy-900">{f.label}</p><p className="text-xs text-slate-500">{f.note}</p></div>
              <Badge variant={f.active ? "success" : "secondary"}>{f.active ? "Enabled" : "Disabled (Demo Safe)"}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
