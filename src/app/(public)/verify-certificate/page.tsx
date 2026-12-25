"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Search, ShieldCheck, ShieldX, Download, Award } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCertificatePDF } from "@/lib/pdf-certificate";

function VerifyCertInner() {
  const params = useSearchParams();
  const { state } = useDemoStore();
  const [query, setQuery] = useState(params.get("id") ?? "CSC-DEMO-2026-0001");
  const [searched, setSearched] = useState(params.get("id") ?? "CSC-DEMO-2026-0001");

  useEffect(() => {
    const id = params.get("id");
    if (id) {
      setQuery(id);
      setSearched(id);
    }
  }, [params]);

  const cert = state.certificates.find(
    (c) => c.certificateCode.toLowerCase() === searched.trim().toLowerCase()
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Public Verification Registry</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">Verify Internship Certificate</h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter a certificate code such as <code>CSC-DEMO-2026-0001</code> (valid sample) or <code>CSC-DEMO-2026-0099</code> (revoked sample).
        </p>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(query);
        }}
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter certificate ID..." className="pl-9" />
        </div>
        <Button type="submit" variant="primary">Verify</Button>
      </form>

      {cert ? (
        <Card className={cert.status === "Valid" ? "border-emerald-300" : "border-rose-300"}>
          <CardContent className="p-6 space-y-5 relative overflow-hidden">
            {cert.isDemo && (
              <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.07]">
                <span className="-rotate-12 text-5xl sm:text-6xl font-black tracking-widest text-rose-700">
                  SAMPLE · DEMO
                </span>
              </div>
            )}

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {cert.status === "Valid" ? (
                  <ShieldCheck className="h-10 w-10 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldX className="h-10 w-10 text-rose-600 shrink-0" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-navy-900">{cert.status === "Valid" ? "Verified Record" : "Certificate Revoked"}</h2>
                    <StatusBadge status={cert.status} />
                    {cert.isDemo && <Badge variant="danger">SAMPLE / DEMO</Badge>}
                  </div>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">{cert.certificateCode}</p>
                </div>
              </div>
              <QRCodeSVG
                value={`https://synostack-campus.example/verify-certificate?id=${cert.certificateCode}`}
                size={76}
                className="rounded-lg border border-slate-200 p-1 bg-white"
              />
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
              <div><p className="text-xs text-slate-500">Intern Name</p><p className="font-semibold text-navy-900">{cert.studentName}</p></div>
              <div><p className="text-xs text-slate-500">Institution</p><p className="font-semibold text-navy-900">{cert.collegeName}</p></div>
              <div><p className="text-xs text-slate-500">Program</p><p className="font-semibold text-indigo-700">{cert.programTitle}</p></div>
              <div><p className="text-xs text-slate-500">Duration</p><p className="font-medium text-slate-800">{cert.durationText}</p></div>
              <div><p className="text-xs text-slate-500">Project Completed</p><p className="font-medium text-slate-800">{cert.projectTitle}</p></div>
              <div><p className="text-xs text-slate-500">Evaluation Summary</p><p className="font-medium text-slate-800">Score {cert.finalScorePct}% · Attendance {cert.attendancePct}%</p></div>
            </div>

            <div className="relative">
              <p className="text-xs text-slate-500 mb-1.5">Skills Covered</p>
              <div className="flex flex-wrap gap-1.5">
                {cert.skillsCovered.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
              </div>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" /> No AICTE, university, or government logo implied.
              </p>
              <Button variant="outline" size="sm" onClick={() => downloadCertificatePDF(cert)}>
                <Download className="h-4 w-4" /> Download Sample PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            No certificate found matching <strong>{searched}</strong>.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading verifier...</div>}>
      <VerifyCertInner />
    </Suspense>
  );
}
