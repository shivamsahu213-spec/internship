import { ShieldCheck, Target, Layers } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">About Us</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">About SynoStack Campus</h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          SynoStack Campus is an independent industrial training, learning management, and college partnership platform built with a single mission: <strong>bridge the gap between academic learning and real-world industry experience</strong>.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card><CardContent className="p-5 space-y-2"><Target className="h-5 w-5 text-indigo-600" /><h2 className="font-semibold text-navy-900 text-sm">Practical Rigor</h2><p className="text-xs text-slate-600">Every track combines structured learning, prerequisite checks, mentor feedback, and sandbox product deliverables.</p></CardContent></Card>
        <Card><CardContent className="p-5 space-y-2"><ShieldCheck className="h-5 w-5 text-teal-600" /><h2 className="font-semibold text-navy-900 text-sm">Honest Governance</h2><p className="text-xs text-slate-600">Zero fabricated placement stats, zero fake testimonials, and transparent institutional MOU accounting.</p></CardContent></Card>
        <Card><CardContent className="p-5 space-y-2"><Layers className="h-5 w-5 text-sky-600" /><h2 className="font-semibold text-navy-900 text-sm">Built to Scale</h2><p className="text-xs text-slate-600">Modern Next.js + Supabase PostgreSQL architecture designed with RLS isolation and Windows/Vercel compatibility.</p></CardContent></Card>
      </div>
    </div>
  );
}
