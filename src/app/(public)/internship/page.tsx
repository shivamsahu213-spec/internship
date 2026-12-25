import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function InternshipPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Internship Experience</p>
        <h1 className="text-3xl font-semibold text-[#10243A] sm:text-4xl">Six-month industrial training designed around verified work.</h1>
        <p className="text-base text-[#556577] leading-relaxed">
          Every cohort moves through structured weekly study, authentic technical or domain assessments, mini projects, supervised sandbox work, and a final evaluation viva.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-y border-[#DCE2E8] py-8 text-sm">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#10243A]">Program Structure</h2>
          <p className="text-[#556577]">• 24 weeks of organized curriculum with explicit prerequisite unlocking.</p>
          <p className="text-[#556577]">• Six assessment rounds prioritizing debugging, implementation, and reasoning.</p>
          <p className="text-[#556577]">• Controlled sandbox assignments using synthetic datasets only.</p>
          <p className="text-[#556577]">• Written mentor review cycles with recorded revision & approval history.</p>
        </div>
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#10243A]">Transparent Policies</h2>
          <p className="text-[#556577]">• Fees are collected offline via approved methods and verified manually by administrators.</p>
          <p className="text-[#556577]">• No online payment gateways, card inputs, or UPI PINs are collected.</p>
          <p className="text-[#556577]">• No guaranteed placements, stipends, AICTE approval, or university recognition claims.</p>
          <p className="text-[#556577]">• Confidential internal products and live customer data are never exposed.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/programs" className="inline-flex h-11 items-center gap-2 rounded-md bg-[#10243A] px-6 text-sm font-medium text-white">
          Explore Programs <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/apply" className="inline-flex h-11 items-center rounded-md border border-[#10243A] px-6 text-sm font-medium text-[#10243A]">
          Apply Now
        </Link>
      </div>
    </div>
  );
}
