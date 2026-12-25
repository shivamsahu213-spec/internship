"use client";

import React, { useEffect, useState } from "react";
import { Input, Label } from "@/components/ui/input";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    brand_name: "SynoStack Campus",
    tagline: "Learn. Build. Experience.",
    fee: 6000,
    company: 5000,
    institution: 1000,
    duration: 6,
    minAtt: 75,
    minScore: 60,
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((j) => {
        if (j.settings) {
          setForm({
            brand_name: j.settings.brand_name,
            tagline: j.settings.tagline,
            fee: j.settings.default_fee_paise / 100,
            company: j.settings.company_allocation_paise / 100,
            institution: j.settings.institution_allocation_paise / 100,
            duration: j.settings.default_duration_months,
            minAtt: Number(j.settings.min_attendance_for_certificate),
            minScore: Number(j.settings.min_avg_score_for_certificate),
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.company + form.institution !== form.fee) {
      toast.error("Company + Institution allocation must equal Total Fee.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand_name: form.brand_name,
        tagline: form.tagline,
        default_fee_paise: Math.round(form.fee * 100),
        company_allocation_paise: Math.round(form.company * 100),
        institution_allocation_paise: Math.round(form.institution * 100),
        default_duration_months: form.duration,
        min_attendance_for_certificate: form.minAtt,
        min_avg_score_for_certificate: form.minScore,
      }),
    });
    setSaving(false);
    if (res.ok) toast.success("Settings persisted to Supabase.");
    else toast.error("Failed to save settings.");
  };

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading platform settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#DCE2E8] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Governance</p>
        <h1 className="text-2xl font-semibold text-[#10243A] mt-1">Platform Settings</h1>
        <p className="text-xs text-[#556577]">Persisted directly in Supabase `platform_settings` (exact integer paise).</p>
      </div>
      <form onSubmit={handleSave} className="rounded-lg border border-[#DCE2E8] bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Brand Name</Label><Input value={form.brand_name} onChange={(e) => setForm({ ...form, brand_name: e.target.value })} /></div>
          <div className="space-y-1"><Label>Tagline</Label><Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1"><Label>Total Fee (INR)</Label><Input type="number" value={form.fee} onChange={(e) => setForm({ ...form, fee: Number(e.target.value) })} /></div>
          <div className="space-y-1"><Label>Company Alloc (INR)</Label><Input type="number" value={form.company} onChange={(e) => setForm({ ...form, company: Number(e.target.value) })} /></div>
          <div className="space-y-1"><Label>Institution Alloc (INR)</Label><Input type="number" value={form.institution} onChange={(e) => setForm({ ...form, institution: Number(e.target.value) })} /></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1"><Label>Duration (Months)</Label><Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} /></div>
          <div className="space-y-1"><Label>Cert Min Attendance %</Label><Input type="number" value={form.minAtt} onChange={(e) => setForm({ ...form, minAtt: Number(e.target.value) })} /></div>
          <div className="space-y-1"><Label>Cert Min Avg Score %</Label><Input type="number" value={form.minScore} onChange={(e) => setForm({ ...form, minScore: Number(e.target.value) })} /></div>
        </div>
        <p className="text-xs text-[#556577]">Preview: {formatINRFromPaise(form.fee * 100)} total ({formatINRFromPaise(form.company * 100)} company + {formatINRFromPaise(form.institution * 100)} approved institutional agreement).</p>
        <button type="submit" disabled={saving} className="h-10 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white cursor-pointer disabled:opacity-60">
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}
