"use client";

import React from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Award, CheckCircle2, Clock, Download, ExternalLink } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { downloadCertificatePDF } from "@/lib/pdf-certificate";
import { toast } from "sonner";

export default function StudentCertificatesPage() {
  const { state, activeStudent, issueDemoCertificate } = useDemoStore();
  const sampleCert =
    state.certificates.find((c) => c.studentId === activeStudent.id && c.status === "Valid") ??
    state.certificates[0];

  const checks = [
    { label: `Attendance ≥ ${state.settings.minAttendanceForCertificate}%`, ok: activeStudent.attendancePct >= state.settings.minAttendanceForCertificate, current: `${activeStudent.attendancePct}%` },
    { label: `Assessment Average ≥ ${state.settings.minAvgScoreForCertificate}%`, ok: activeStudent.avgScorePct >= state.settings.minAvgScoreForCertificate, current: `${activeStudent.avgScorePct}%` },
    { label: "All 6 Modules Completed", ok: activeStudent.completedModuleIds.length >= 6, current: `${activeStudent.completedModuleIds.length}/6` },
    { label: "Final Capstone Approved", ok: activeStudent.overallProgressPct >= 100, current: `${activeStudent.overallProgressPct}%` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Certificates & Verification</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Certificates are issued only after configured completion rules are met. Demo downloads carry a SAMPLE / DEMO watermark.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Your Eligibility Checklist</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {checks.map((c) => (
            <div key={c.label} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs">
              <span className="flex items-center gap-2 font-medium text-slate-800">
                {c.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Clock className="h-4 w-4 text-amber-500" />}
                {c.label}
              </span>
              <Badge variant={c.ok ? "success" : "warning"}>{c.current}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {sampleCert && (
        <Card className="border-indigo-200 overflow-hidden relative">
          <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
            <span className="-rotate-12 text-6xl font-black text-rose-700 tracking-widest">SAMPLE · DEMO</span>
          </div>
          <CardContent className="p-6 space-y-5 relative">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="danger">SAMPLE / DEMO WATERMARK</Badge>
                  <Badge variant="success">{sampleCert.status}</Badge>
                </div>
                <h2 className="text-xl font-bold text-navy-900 flex items-center gap-2 mt-1">
                  <Award className="h-5 w-5 text-indigo-600" /> {sampleCert.programTitle}
                </h2>
                <p className="text-sm text-slate-600">Previewed for: <strong>{sampleCert.studentName}</strong> ({sampleCert.collegeName})</p>
                <p className="text-xs font-mono text-slate-500">ID: {sampleCert.certificateCode}</p>
              </div>
              <QRCodeSVG
                value={`https://cynostack-campus.example/verify-certificate?id=${sampleCert.certificateCode}`}
                size={84}
                className="rounded-lg border border-slate-200 p-1.5 bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
              <Button variant="primary" size="sm" onClick={() => downloadCertificatePDF(sampleCert)}>
                <Download className="h-4 w-4" /> Download Watermarked PDF
              </Button>
              <Link href={`/verify-certificate?id=${sampleCert.certificateCode}`}>
                <Button variant="outline" size="sm">
                  <ExternalLink className="h-4 w-4" /> Open Public Verifier
                </Button>
              </Link>
              <Button
                variant="teal"
                size="sm"
                onClick={() => {
                  const issued = issueDemoCertificate(activeStudent.id);
                  downloadCertificatePDF(issued);
                  toast.success(`Generated sample PDF preview: ${issued.certificateCode}`);
                }}
              >
                Preview Mine (Watermarked Demo)
              </Button>
            </div>
            <p className="text-[11px] text-slate-500">No AICTE, university, or government logos are used without explicit authorization.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
