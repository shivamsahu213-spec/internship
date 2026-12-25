"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, ShieldCheck, BarChart3, QrCode, FileSpreadsheet } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatINRFromPaise } from "@/lib/utils";
import { toast } from "sonner";

export default function CollegePartnershipPage() {
  const { state, addInquiry } = useDemoStore();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    collegeName: "",
    contactName: "",
    designation: "Placement Officer",
    email: "",
    phone: "",
    city: "",
    estimatedStudents: "60",
    preferredPrograms: "Full Stack Web Development, Data Analytics",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.collegeName || !form.contactName || !form.email) {
      toast.error("Please fill in college name, contact person, and email.");
      return;
    }
    addInquiry(form);
    setSubmitted(true);
    toast.success("Partnership inquiry recorded in Demo Mode.");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">For Principals, HODs & Placement Officers</p>
            <h1 className="mt-1 text-3xl font-bold text-navy-900">Transparent Institutional Partnerships</h1>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Give your departments real-time visibility into student attendance, assessment readiness, live-project deliverables, and institutional MOU accounting.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { icon: BarChart3, title: "Academic Monitoring", desc: "Department-wise progress, scores, attendance & early at-risk intervention flags." },
              { icon: QrCode, title: "Unique Code & QR", desc: "College-specific registration link and scannable QR code for campus drives." },
              { icon: FileSpreadsheet, title: "CSV Onboarding & Exports", desc: "Bulk student imports and downloadable CSV reports for NAAC/internal reviews." },
              { icon: ShieldCheck, title: "Strict Tenant Isolation", desc: "PostgreSQL RLS ensures each college sees only its own authorized records." },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="p-4 space-y-1.5">
                  <item.icon className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-semibold text-navy-900">{item.title}</h3>
                  <p className="text-xs text-slate-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-indigo-200 bg-indigo-50/40">
            <CardContent className="p-5 space-y-2 text-sm text-slate-700">
              <p className="font-semibold text-navy-900 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-indigo-600" /> Institutional Allocation Governance
              </p>
              <p className="text-xs leading-relaxed">
                Default configurable model: <strong>{formatINRFromPaise(state.settings.defaultFeePaise)}</strong> total fee ({formatINRFromPaise(state.settings.companyAllocationPaise)} company delivery + <strong>{formatINRFromPaise(state.settings.institutionAllocationPaise)}</strong> approved institutional MOU allocation). Paid only against an authorized institutional agreement — never as personal referral payouts.
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-1.5 pt-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> Unpaid or refunded enrollments never accrue settled institutional allocation.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Institutional Walkthrough</CardTitle>
              <CardDescription>
                Submit a partnership inquiry. In Demo Mode, inquiries appear immediately inside the Admin Console.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                  <h3 className="text-base font-bold text-emerald-900">Inquiry Saved (Demo Mode)</h3>
                  <p className="text-xs text-emerald-800">
                    Thank you! Your inquiry for <strong>{form.collegeName}</strong> has been logged in the Admin audit & college queue.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => setSubmitted(false)} className="mt-2">
                    Submit Another Inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="collegeName">Institution / College Name *</Label>
                    <Input id="collegeName" required value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} placeholder="e.g., Sahyadri Institute of Engineering" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="contactName">Contact Person *</Label>
                      <Input id="contactName" required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Dr. / Prof. Name" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="designation">Designation</Label>
                      <Input id="designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="Principal / TPO / HOD" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Official Email *</Label>
                      <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="principal@college.edu" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 90000 00000" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="city">City & State</Label>
                      <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Pune, Maharashtra" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="est">Estimated Students</Label>
                      <Input id="est" type="number" value={form.estimatedStudents} onChange={(e) => setForm({ ...form, estimatedStudents: e.target.value })} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="programs">Preferred Domains</Label>
                    <Input id="programs" value={form.preferredPrograms} onChange={(e) => setForm({ ...form, preferredPrograms: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="message">Notes / Preferred Demo Slot</Label>
                    <Textarea id="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Share departments, preferred timeline, or questions..." />
                  </div>
                  <Button type="submit" variant="primary" className="w-full" size="lg">
                    Submit Partnership Inquiry
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
