"use client";

import React, { useState } from "react";
import { Mail, MapPin, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Contact</p>
          <h1 className="text-3xl font-bold text-navy-900">Get in touch with CynoStack Campus</h1>
          <p className="text-sm text-slate-600">
            Questions about upcoming cohorts, curriculum tracks, or institutional demonstrations? Reach out below.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-700">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-indigo-600" /> campus-demo@cynostack.example</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-600" /> India · Hybrid & Online Cohorts</p>
          </div>
          <p className="text-xs text-slate-500 pt-2">
            Demo Mode notice: Contact submissions are simulated locally and not dispatched to external mail servers.
          </p>
        </div>
        <div className="md:col-span-7">
          <Card>
            <CardHeader><CardTitle>Send a Message</CardTitle></CardHeader>
            <CardContent>
              {sent ? (
                <div className="py-6 text-center space-y-2">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                  <p className="font-semibold text-navy-900">Message captured (Demo preview)</p>
                  <Button variant="outline" size="sm" onClick={() => setSent(false)}>Send Another</Button>
                </div>
              ) : (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                    toast.success("Message recorded in Demo Mode.");
                  }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5"><Label>Full Name *</Label><Input required placeholder="Your name" /></div>
                    <div className="space-y-1.5"><Label>Email *</Label><Input required type="email" placeholder="you@example.com" /></div>
                  </div>
                  <div className="space-y-1.5"><Label>Subject *</Label><Input required placeholder="Program / Partnership question" /></div>
                  <div className="space-y-1.5"><Label>Message *</Label><Textarea required placeholder="How can we help?" /></div>
                  <Button type="submit" variant="primary" className="w-full">Send Message</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
