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
        <h1 className="text-2xl font-bold text-navy-900">Platform Settings &amp; Governance</h1>
        <p className="text-sm text-slate-600 mt-0.5">Configure pricing splits, program duration, certificate rules, and optional integrations.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configurable Pricing &amp; Allocation Model</CardTitle>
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
          <Button variant="primary" onClick={handleSave}>Save Pricing &amp; Governance Rules</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Payment Policy &amp; Optional Integrations</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div><p className="font-semibold text-navy-900">Manual Offline Payment Verification</p><p className="text-xs text-slate-500">All payments collected externally (UPI, Bank Transfer, Cash, Cheque, DD). Zero payment gateways integrated.</p></div>
            <Badge variant="success">Active Policy</Badge>
          </div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div><p className="font-semibold text-navy-900">Judge0 Isolated Code Sandbox</p><p className="text-xs text-slate-500">Prevents running untrusted code on Vercel server.</p></div>
            <Badge variant="secondary">Optional / Disabled</Badge>
          </div>
          <div className="flex items-center justify-between">
            <div><p className="font-semibold text-navy-900">Optional AI Assistant Adapter</p><p className="text-xs text-slate-500">No paid AI API required.</p></div>
            <Badge variant="secondary">Optional / Disabled</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
