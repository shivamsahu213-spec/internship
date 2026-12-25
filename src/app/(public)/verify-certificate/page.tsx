"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, ShieldCheck, ShieldX } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CertRow {
  certificate_code: string;
  student_name: string;
  college_name: string | null;
  program_title: string;
  duration_text: string;
  completion_date: string;
  signatory_name: string;
  signatory_title: string;
  skills_covered: string[];
  status: string;
  is_demo: boolean;
}

function VerifyInner() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("id") ?? "");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [cert, setCert] = useState<CertRow | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const r = await fetch(`/api/public/verify-certificate?code=${encodeURIComponent(query.trim())}`);
      if (r.ok) {
        const j = await r.json();
        setCert(j.certificate ?? null);
      } else {
        setCert(null);
      }
    } catch {
      setCert(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Verification Registry</p>
        <h1 className="text-3xl font-semibold text-[#10243A]">Verify Certificate</h1>
        <p className="text-sm text-[#556577]">Enter an issued SynoStack Campus certificate code to verify its status directly against the database.</p>
      </div>

      <form onSubmit={handleVerify} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#556577] absolute left-3 top-3" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter certificate code..." className="pl-9 bg-white" />
        </div>
        <button type="submit" disabled={loading} className="h-10 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white cursor-pointer disabled:opacity-60">
          {loading ? "Checking..." : "Verify"}
        </button>
      </form>

      {searched && !loading && !cert && (
        <div className="rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-8 text-center text-sm text-[#556577]">
          No certificate record was found matching <strong>{query}</strong>.
        </div>
      )}

      {cert && (
        <div className={`rounded-lg border bg-white p-6 space-y-4 ${cert.status === "Valid" ? "border-emerald-300" : "border-rose-300"}`}>
          <div className="flex items-center gap-3">
            {cert.status === "Valid" ? <ShieldCheck className="h-8 w-8 text-[#137F78]" /> : <ShieldX className="h-8 w-8 text-rose-600" />}
            <div>
              <p className="font-semibold text-[#10243A]">{cert.status === "Valid" ? "Verified Certificate" : `Status: ${cert.status}`}</p>
              <p className="text-xs font-mono text-[#556577]">{cert.certificate_code}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm border-t border-[#DCE2E8] pt-4">
            <div><p className="text-xs text-[#556577]">Recipient</p><p className="font-medium text-[#10243A]">{cert.student_name}</p></div>
            <div><p className="text-xs text-[#556577]">Program</p><p className="font-medium text-[#10243A]">{cert.program_title}</p></div>
            <div><p className="text-xs text-[#556577]">Duration</p><p className="text-[#25364A]">{cert.duration_text}</p></div>
            <div><p className="text-xs text-[#556577]">Completion Date</p><p className="text-[#25364A]">{cert.completion_date}</p></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#556577]">Loading verifier...</div>}>
      <VerifyInner />
    </Suspense>
  );
}
