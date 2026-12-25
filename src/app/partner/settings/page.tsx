"use client";

import React, { useEffect, useState } from "react";

export default function PartnerSettingsPage() {
  const [college, setCollege] = useState<{ name: string; code: string; city: string; state: string; status: string; registration_link_active: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/portal/partner").then((r) => r.json()).then((j) => setCollege(j.college ?? null)).finally(() => setLoading(false)); }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Institutional Portal</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Institution Configuration</h1></div>
      {loading ? <div className="text-sm text-[#556577]">Loading configuration...</div> : !college ? <div className="rounded-lg border border-[#DCE2E8] bg-white p-10 text-center text-sm text-[#556577]">No college record linked to this account.</div> : (
        <div className="rounded-lg border border-[#DCE2E8] bg-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div><p className="text-xs text-[#556577]">Institution Name</p><p className="font-semibold text-[#10243A]">{college.name}</p></div>
          <div><p className="text-xs text-[#556577]">Code</p><p className="font-mono font-semibold text-[#137F78]">{college.code}</p></div>
          <div><p className="text-xs text-[#556577]">Location</p><p>{college.city}, {college.state}</p></div>
          <div><p className="text-xs text-[#556577]">Registration Link</p><p>{college.registration_link_active ? "Active" : "Deactivated"}</p></div>
        </div>
      )}
    </div>
  );
}
