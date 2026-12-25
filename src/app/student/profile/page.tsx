"use client";

import React, { useEffect, useState } from "react";
import { Input, Label, Textarea } from "@/components/ui/input";
import { toast } from "sonner";

export default function StudentProfilePage() {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", bio: "", github_url: "", linkedin_url: "", portfolio_url: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/profile").then((r) => r.json()).then((j) => {
      if (j.profile) setForm({
        full_name: j.profile.full_name ?? "",
        email: j.profile.email ?? "",
        phone: j.profile.phone ?? "",
        bio: j.profile.bio ?? "",
        github_url: j.profile.github_url ?? "",
        linkedin_url: j.profile.linkedin_url ?? "",
        portfolio_url: j.profile.portfolio_url ?? "",
      });
    }).finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: form.phone, bio: form.bio, github_url: form.github_url, linkedin_url: form.linkedin_url, portfolio_url: form.portfolio_url }),
    });
    if (res.ok) toast.success("Profile updated in Supabase.");
    else toast.error("Failed to update profile.");
  };

  if (loading) return <div className="py-12 text-sm text-[#556577]">Loading profile...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#DCE2E8] pb-4"><p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Account</p><h1 className="text-2xl font-semibold text-[#10243A] mt-1">Profile Settings</h1></div>
      <form onSubmit={save} className="rounded-lg border border-[#DCE2E8] bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Full Name</Label><Input value={form.full_name} disabled className="bg-[#F4F6F8]" /></div>
          <div className="space-y-1"><Label>Email</Label><Input value={form.email} disabled className="bg-[#F4F6F8]" /></div>
          <div className="space-y-1"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="space-y-1"><Label>GitHub URL</Label><Input value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} /></div>
          <div className="space-y-1"><Label>LinkedIn URL</Label><Input value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} /></div>
          <div className="space-y-1"><Label>Portfolio URL</Label><Input value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} /></div>
        </div>
        <div className="space-y-1"><Label>Bio</Label><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
        <button type="submit" className="h-10 rounded-md bg-[#10243A] px-5 text-sm font-medium text-white cursor-pointer">Save Changes</button>
      </form>
    </div>
  );
}
