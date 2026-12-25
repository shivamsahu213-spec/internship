import Link from "next/link";
import { ArrowRight, Lock, CheckCircle2, ClipboardCheck, FolderKanban, Award, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STEPS = [
  { icon: Users, step: "01", title: "College MOU or Individual Registration", desc: "Students enroll through their authorized college code/QR link or direct application preview." },
  { icon: Lock, step: "02", title: "Prerequisite-Gated 6-Month Roadmap", desc: "Modules unlock progressively based on assessment scores, required submissions, attendance, and mentor review." },
  { icon: ClipboardCheck, step: "03", title: "Six Structured Assessment Rounds", desc: "Technical tracks include MCQs, coding challenges (Judge0-ready adapter), and GitHub PRs. Non-technical tracks use case studies and presentations." },
  { icon: FolderKanban, step: "04", title: "Supervised Live Project Execution", desc: "Collaborate inside CafeQR and CynoStack synthetic sandboxes with Kanban boards, sprint goals, and review cycles." },
  { icon: CheckCircle2, step: "05", title: "Mentor Evaluation & Remediation", desc: "Mentors approve work, request revisions, or record prerequisite overrides with a complete audit trail." },
  { icon: Award, step: "06", title: "Career Readiness & Verified Certificate", desc: "Complete capstone presentation, mock interview prep, and receive a QR-verifiable completion certificate upon meeting all criteria." },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Workflow Architecture</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">How CynoStack Campus Works</h1>
        <p className="mt-2 text-base text-slate-600 max-w-2xl">
          Every stage links learning, assessment, supervised project execution, institutional oversight, and verified certification into one transparent system.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((s) => (
          <Card key={s.step}>
            <CardContent className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold text-slate-400">STEP {s.step}</span>
              </div>
              <h2 className="text-base font-bold text-navy-900">{s.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/programs"><Button variant="primary">Explore Programs <ArrowRight className="h-4 w-4" /></Button></Link>
        <Link href="/college-partnership"><Button variant="outline">College Partnership Guide</Button></Link>
      </div>
    </div>
  );
}
