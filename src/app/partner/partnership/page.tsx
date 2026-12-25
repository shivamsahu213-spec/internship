"use client";

import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy } from "lucide-react";
import { toast } from "sonner";

export default function PartnerPartnershipPage() {
  const [college, setCollege] = useState<{ name: string; code: string; status: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/portal/partner")
      .then((r) => r.json())
      .then((j) => setCollege(j.college ?? null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading partnership details...</div>;
  if (!college) return <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No active college partnership record linked to this account yet.</div>;

  const url = `${typeof window !== "undefined" ? window.location.origin : ""}/apply?college=${college.code}`;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Enrollment Distribution</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">{college.name}</h1>
      </div>
      <div className="rounded-lg border border-[#DCE2E8] bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <QRCodeSVG value={url} size={148} className="rounded border border-[#DCE2E8] p-2 bg-white" />
        <div className="space-y-2 text-sm">
          <p className="text-xs text-[#556577]">College Enrollment Code</p>
          <p className="text-2xl font-mono font-semibold text-[#10243A]">{college.code}</p>
          <p className="font-mono text-xs text-[#137F78] break-all">{url}</p>
          <button
            onClick={() => { navigator.clipboard?.writeText(url); toast.success("Copied registration link."); }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#10243A] px-3.5 text-xs font-medium text-[#10243A] cursor-pointer mt-1"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Enrollment Link
          </button>
        </div>
      </div>
    </div>
  );
}
