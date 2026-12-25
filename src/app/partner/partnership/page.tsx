"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, CheckCircle2, ShieldCheck } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatINRFromPaise, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function PartnerPartnershipPage() {
  const { activeCollege } = useDemoStore();
  const regUrl = `https://synostack-campus.example/student/register?college=${activeCollege.code}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Partnership Agreement & Student QR Onboarding</h1>
        <p className="text-sm text-slate-600 mt-0.5">Share your institutional enrollment code or QR code with authorized departments.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader><CardTitle className="text-base">MOU Agreement Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><p className="text-xs text-slate-500">Agreement Ref</p><p className="font-mono font-bold text-navy-900">{activeCollege.agreementRef}</p></div>
              <div><p className="text-xs text-slate-500">Status</p><Badge variant="success">{activeCollege.partnershipStatus}</Badge></div>
              <div><p className="text-xs text-slate-500">Authorized Principal</p><p className="font-medium">{activeCollege.principalName}</p></div>
              <div><p className="text-xs text-slate-500">Faculty Coordinator</p><p className="font-medium">{activeCollege.coordinatorName}</p></div>
              <div><p className="text-xs text-slate-500">Valid Until</p><p className="font-medium">{formatDate(activeCollege.agreementValidUntil)}</p></div>
              <div><p className="text-xs text-slate-500">Approved Institutional Allocation</p><p className="font-bold text-indigo-700">{formatINRFromPaise(activeCollege.institutionAllocationPaise)} / eligible enrollment</p></div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex gap-2 mt-2">
              <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Allocations are remitted strictly against this institutional agreement account after payment, refund, and eligibility conditions clear. Personal payouts are prohibited.</span>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader><CardTitle className="text-base">Student Registration QR</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center text-center space-y-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <QRCodeSVG value={regUrl} size={156} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Unique College Code</p>
              <p className="text-xl font-mono font-bold text-indigo-700">{activeCollege.code}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(regUrl);
                toast.success("Copied registration link!");
              }}
            >
              <Copy className="h-3.5 w-3.5" /> Copy Registration Link
            </Button>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Auto-tags enrolled students to {activeCollege.shortName}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
