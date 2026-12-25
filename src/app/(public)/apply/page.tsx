import Link from "next/link";
import { ArrowRight, GraduationCap, Building2, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ApplyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Apply for Internship</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">Choose Your Enrollment Path</h1>
        <p className="mt-2 text-sm text-slate-600">
          In Demo Mode, you can simulate full student registration with fee breakdown preview and zero live payment collection.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card className="border-indigo-200">
          <CardContent className="p-6 space-y-4">
            <span className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </span>
            <h2 className="text-lg font-bold text-navy-900">Student Registration (Demo)</h2>
            <p className="text-sm text-slate-600">
              Select a program, enter your optional college code (e.g., <code>SIET2026</code>), preview the transparent fee split, and launch straight into your Student Dashboard.
            </p>
            <Link href="/student/register" className="block">
              <Button variant="primary" className="w-full">Continue as Student <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <span className="h-11 w-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Building2 className="h-6 w-6" />
            </span>
            <h2 className="text-lg font-bold text-navy-900">College / Batch Nomination</h2>
            <p className="text-sm text-slate-600">
              Principals, HODs, and Placement Officers can initiate a cohort partnership and request a dedicated college portal demo.
            </p>
            <Link href="/college-partnership" className="block">
              <Button variant="outline" className="w-full">Request College Partnership <ArrowRight className="h-4 w-4" /></Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <p className="flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-teal-600" />
        Real fee collection remains disabled until payment, legal, and operational approvals are configured.
      </p>
    </div>
  );
}
