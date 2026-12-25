"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { EditorialImage } from "@/components/ui/editorial-image";
import { Input, Label, Textarea } from "@/components/ui/input";
import { toast } from "sonner";

export default function CollegePartnershipPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    collegeName: "",
    contactName: "",
    designation: "",
    email: "",
    phone: "",
    city: "",
    estimatedStudents: "",
    preferredPrograms: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/public/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          estimatedStudents: form.estimatedStudents ? Number(form.estimatedStudents) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not submit inquiry.");
      } else {
        setSubmitted(true);
        toast.success("Inquiry recorded successfully.");
      }
    } catch {
      toast.error("Network error submitting inquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">College Partnerships</p>
            <h1 className="mt-2 text-3xl font-semibold text-[#10243A]">Structured institutional collaboration.</h1>
            <p className="mt-3 text-sm text-[#556577] leading-relaxed">
              Partner institutions receive isolated administrative visibility scoped strictly to their enrolled students, batch schedules, attendance records, assessment progress, and written agreement governance.
            </p>
          </div>
          <EditorialImage
            src="/images/partnerships/campus-leadership.webp"
            alt="Illustrative academic coordinators reviewing curriculum"
            label="Academic Coordination & Reporting"
            aspectClass="aspect-[16/10]"
          />
          <ul className="space-y-2 text-sm text-[#25364A] border-t border-[#DCE2E8] pt-5">
            <li>• Dedicated college registration link and QR code managed by admins.</li>
            <li>• Strict row-level tenant isolation across colleges and student records.</li>
            <li>• Institutional partnership allocations governed strictly under signed agreements — never personal payouts.</li>
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-lg border border-[#DCE2E8] bg-[#F4F6F8] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#10243A] mb-1">Request a Partnership Discussion</h2>
            <p className="text-xs text-[#556577] mb-6">Your inquiry is stored securely in Supabase for administrator follow-up.</p>
            {submitted ? (
              <div className="rounded-lg border border-emerald-200 bg-white p-6 text-center space-y-2">
                <CheckCircle2 className="h-9 w-9 text-[#137F78] mx-auto" />
                <p className="font-semibold text-[#10243A]">Inquiry Recorded</p>
                <p className="text-xs text-[#556577]">Thank you for contacting SynoStack Campus regarding <strong>{form.collegeName}</strong>.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5"><Label>Institution Name *</Label><Input required className="bg-white" value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Contact Person *</Label><Input required className="bg-white" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Designation *</Label><Input required className="bg-white" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="Principal / HOD / TPO" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Official Email *</Label><Input required type="email" className="bg-white" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Phone</Label><Input className="bg-white" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>City</Label><Input className="bg-white" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Estimated Students</Label><Input type="number" className="bg-white" value={form.estimatedStudents} onChange={(e) => setForm({ ...form, estimatedStudents: e.target.value })} /></div>
                </div>
                <div className="space-y-1.5"><Label>Preferred Domains</Label><Input className="bg-white" value={form.preferredPrograms} onChange={(e) => setForm({ ...form, preferredPrograms: e.target.value })} /></div>
                <div className="space-y-1.5"><Label>Message</Label><Textarea className="bg-white" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
                <button type="submit" disabled={loading} className="w-full h-11 rounded-md bg-[#10243A] text-sm font-medium text-white hover:bg-[#16304C] transition-colors cursor-pointer disabled:opacity-60">
                  {loading ? "Submitting..." : "Submit Inquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
