"use client";

import React from "react";
import { Download, ShieldX } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/misc";
import { downloadCertificatePDF } from "@/lib/pdf-certificate";
import { toast } from "sonner";

export default function AdminCertificatesPage() {
  const { state, revokeCertificate } = useDemoStore();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy-900">Certificate Registry & Revocation</h1>
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
              <tr><th className="p-3">Code</th><th className="p-3">Intern</th><th className="p-3">Program</th><th className="p-3">Watermark</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.certificates.map((c) => (
                <tr key={c.id}>
                  <td className="p-3 font-mono text-xs text-indigo-600">{c.certificateCode}</td>
                  <td className="p-3 font-medium">{c.studentName}</td>
                  <td className="p-3 text-xs">{c.programTitle}</td>
                  <td className="p-3">{c.isDemo ? <Badge variant="danger">SAMPLE/DEMO</Badge> : <Badge variant="success">Official</Badge>}</td>
                  <td className="p-3"><StatusBadge status={c.status} /></td>
                  <td className="p-3 flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => downloadCertificatePDF(c)}><Download className="h-3.5 w-3.5" /></Button>
                    {c.status === "Valid" && (
                      <Button variant="destructive" size="sm" onClick={() => { revokeCertificate(c.id); toast.success(`Revoked ${c.certificateCode}.`); }}>
                        <ShieldX className="h-3.5 w-3.5" /> Revoke
                      </Button>
                    )}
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
